import express from "express";
import http from "http";
import path from "path";
import { WebSocketServer, WebSocket } from "ws";
import { createServer as createViteServer } from "vite";
import { generateClassicGameWords, generateWordHuntRounds, AnagramRoundData, canFormWithLetters } from "./src/data";
import { ClientMessage, ServerMessage, Room, Player, WordData, GameMode, WordHuntGuess } from "./src/types";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    }
  }
});

// Turkish locale-aware uppercase converter
function toTurkishUpperCase(str: string): string {
  if (!str) return "";
  return str
    .replace(/i/g, "İ")
    .replace(/ı/g, "I")
    .replace(/ğ/g, "Ğ")
    .replace(/ü/g, "Ü")
    .replace(/ş/g, "Ş")
    .replace(/ö/g, "Ö")
    .replace(/ç/g, "Ç")
    .toUpperCase()
    .trim();
}

// Turkish locale-aware lowercase converter
function toTurkishLowerCase(str: string): string {
  if (!str) return "";
  return str
    .replace(/I/g, "ı")
    .replace(/İ/g, "i")
    .toLocaleLowerCase("tr-TR")
    .trim();
}

// Analyze proposed guess against letters pool to return precise Turkish feedback if letters are mismatched
function getLetterMismatchError(word: string, pool: string[]): string | null {
  const wordUpper = toTurkishUpperCase(word);
  const poolUpper = pool.map(l => toTurkishUpperCase(l));

  // Count chars in word
  const wordCounts: Record<string, number> = {};
  for (const char of wordUpper) {
    wordCounts[char] = (wordCounts[char] || 0) + 1;
  }

  // Count chars in pool
  const poolCounts: Record<string, number> = {};
  for (const char of poolUpper) {
    poolCounts[char] = (poolCounts[char] || 0) + 1;
  }

  // 1. Check if any char is completely absent (allowing I/İ interchangeably)
  for (const char of Object.keys(wordCounts)) {
    if (!poolCounts[char]) {
      if (char === "İ" && poolCounts["I"]) {
        // match
      } else if (char === "I" && poolCounts["İ"]) {
        // match
      } else {
        return `Kullandığınız "${char}" harfi harf havuzunda bulunmuyor!`;
      }
    }
  }

  // 2. Draft/consume checking to see if any char is used more times than it exists
  const poolCopy = [...poolUpper];
  for (let i = 0; i < wordUpper.length; i++) {
    const char = wordUpper[i];
    let indexInPool = poolCopy.indexOf(char);
    if (indexInPool === -1) {
      if (char === "İ" || char === "I") {
        const altChar = char === "İ" ? "I" : "İ";
        indexInPool = poolCopy.indexOf(altChar);
      }
    }

    if (indexInPool === -1) {
      const allowedCount = poolUpper.filter(c => c === char || ((char === "İ" || char === "I") && (c === "İ" || c === "I"))).length;
      const proposedCount = wordCounts[char] || 0;
      return `Harfleri doğru kullanamadınız! Havuzda sadece ${allowedCount} adet "${char}" harfi var ama siz ${proposedCount} adet kullandınız.`;
    }
    poolCopy.splice(indexInPool, 1);
  }

  return null;
}

const app = express();
const server = http.createServer(app);
const PORT = 3000;

const wss = new WebSocketServer({ noServer: true });

// Active Rooms
const rooms = new Map<string, Room>();

// Hidden server-side answers
const roomClassicWords = new Map<string, WordData[]>();
const roomWordHuntRounds = new Map<string, AnagramRoundData[]>();

// WS Connection mappings
const wsConnections = new Map<WebSocket, { roomId: string; playerId: string }>();

// Garbade Collector for dead rooms
setInterval(() => {
  const now = Date.now();
  for (const [roomId, room] of rooms.entries()) {
    const activeClients = room.players.filter(p => p.isActive);
    if (activeClients.length === 0 && (now - room.lastActive > 15000)) {
      console.log(`GC: Room ${roomId} clean up.`);
      rooms.delete(roomId);
      roomClassicWords.delete(roomId);
      roomWordHuntRounds.delete(roomId);
    }
  }
}, 10000);

// Broadcast update state to clients
function broadcastToRoom(roomId: string) {
  const room = rooms.get(roomId);
  if (!room) return;

  room.lastActive = Date.now();

  let targetWordStr: string | null = null;
  if (room.gameMode === "KLASİK") {
    const classicWords = roomClassicWords.get(roomId);
    if (classicWords && (room.status === "ROUND_END" || room.status === "FINISHED") && room.activeWordIndex < classicWords.length) {
      targetWordStr = classicWords[room.activeWordIndex].word;
    }
  }

  const payload: ServerMessage = {
    type: "ROOM_STATE",
    payload: {
      room,
      activeWordString: targetWordStr,
    },
  };

  const serialized = JSON.stringify(payload);

  for (const [ws, info] of wsConnections.entries()) {
    if (info.roomId === roomId && ws.readyState === WebSocket.OPEN) {
      ws.send(serialized);
    }
  }
}

// Emits clean sounds to room
function emitSoundToRoom(roomId: string, soundType: "correct" | "wrong" | "letter" | "tick" | "gameover" | "start") {
  const msg = JSON.stringify({ type: "SOUND", payload: { soundType } });
  for (const [ws, info] of wsConnections.entries()) {
    if (info.roomId === roomId && ws.readyState === WebSocket.OPEN) {
      ws.send(msg);
    }
  }
}

// Emits warning alerts
function emitAlertToRoom(roomId: string, text: string, alertType: "success" | "warning" | "info" = "info") {
  const msg = JSON.stringify({ type: "ALERT", payload: { text, alertType } });
  for (const [ws, info] of wsConnections.entries()) {
    if (info.roomId === roomId && ws.readyState === WebSocket.OPEN) {
      ws.send(msg);
    }
  }
}

// Game Clock (ticks every 1 second)
setInterval(() => {
  for (const [roomId, room] of rooms.entries()) {
    if (room.status !== "PLAYING") continue;

    if (room.timer > 0) {
      room.timer--;

      // Low time warnings
      if (room.timer <= 8 && room.timer > 0) {
        emitSoundToRoom(roomId, "tick");
      }

      if (room.timer === 0) {
        // Round Time Expired!
        if (room.gameMode === "KLASİK") {
          // --- Classic Mode Timeout ---
          let playersWithDeductions: string[] = [];
          room.players.forEach(p => {
            if (p.isActive) {
              p.score -= 2;
              playersWithDeductions.push(p.name);
            }
          });

          const wordsList = roomClassicWords.get(roomId);
          const answer = wordsList ? wordsList[room.activeWordIndex].word : "";

          emitSoundToRoom(roomId, "wrong");
          emitAlertToRoom(
            roomId,
            `Süre Bitti! Doğru Kelime: "${answer}". Süreyi kaçırdığınız için her aktif oyuncudan 2 puan kesildi.`,
            "warning"
          );

          room.status = "ROUND_END";
          if (room.activeWord) {
            room.activeWord.revealedLetters = room.activeWord.revealedLetters.map(() => true);
            room.activeWord.revealedWord = answer;
          }

          broadcastToRoom(roomId);

          setTimeout(() => {
            advanceRound(roomId);
          }, 4500);

        } else {
          // --- Word Hunt (Kelime Avı) Mode Timeout ---
          // process longest word, speed winners, and deduct from those with zero entries
          const roundGuesses = room.wordHuntRoundGuesses;
          
          let longestGuess: WordHuntGuess | null = null;
          let longestLen = 0;

          roundGuesses.forEach(g => {
            if (g.length > longestLen) {
              longestLen = g.length;
              longestGuess = g;
            }
          });

          // Award bonus (+15 points) for longest word formed!
          if (longestGuess) {
            const winnerId = (longestGuess as WordHuntGuess).playerId;
            const wPlayer = room.players.find(p => p.id === winnerId);
            if (wPlayer) {
              wPlayer.score += 15;
              emitAlertToRoom(
                roomId,
                `Tebrikler! En uzun kelimeyi "${(longestGuess as WordHuntGuess).word}" (${longestLen} harfli) ile ${wPlayer.name} yazarak +15 Bonus Puan kazandı!`,
                "success"
              );
            }
          }

          // Deduct score (-3 points) from players who couldn't find a single valid word
          let zeroSubmissionsCount = 0;
          room.players.forEach(p => {
            if (p.isActive) {
              const hasSub = roundGuesses.some(g => g.playerId === p.id);
              if (!hasSub) {
                p.score -= 3;
                zeroSubmissionsCount++;
              }
            }
          });

          if (zeroSubmissionsCount > 0) {
            emitAlertToRoom(
              roomId,
              `Süre bitti! Hiç kelime bulamayan yarışmacılardan 3 puan kesildi!`,
              "warning"
            );
          }

          emitSoundToRoom(roomId, "correct");
          room.status = "ROUND_END";
          broadcastToRoom(roomId);

          setTimeout(() => {
            advanceRound(roomId);
          }, 6000);
        }
      } else {
        broadcastToRoom(roomId);
      }
    }
  }
}, 1000);

// Advance Game Round seamlessly
function advanceRound(roomId: string) {
  const room = rooms.get(roomId);
  if (!room) return;

  room.activeWordIndex++;
  room.roundGuesses = [];
  room.wordHuntRoundGuesses = [];

  const totalWords = room.totalWords; // 9 rounds total

  if (room.activeWordIndex >= totalWords) {
    room.status = "FINISHED";
    room.activeWord = null;
    room.wordHunt = null;
    emitSoundToRoom(roomId, "gameover");
    emitAlertToRoom(roomId, "Oyun Bitti! Şampiyonluk podyumundaki kazananları tebrik ederiz!", "success");
    broadcastToRoom(roomId);
  } else {
    // Dynamic difficulty mapping based on round index:
    // Round 0-2 (1-3): KOLAY, 3-5 (4-6): ORTA, 6-8 (7-9): ZOR
    const idx = room.activeWordIndex;
    if (idx < 3) room.difficulty = "KOLAY";
    else if (idx < 6) room.difficulty = "ORTA";
    else room.difficulty = "ZOR";

    room.status = "PLAYING";

    if (room.gameMode === "KLASİK") {
      const wordsList = roomClassicWords.get(roomId);
      if (wordsList && wordsList[idx]) {
        const nextWord = wordsList[idx];
        room.timer = 45;
        room.activeWord = {
          question: nextWord.question,
          wordLength: nextWord.word.length,
          revealedLetters: new Array(nextWord.word.length).fill(false),
          potentialPoints: nextWord.word.length * 10,
          revealedWord: "_".repeat(nextWord.word.length),
        };
        emitAlertToRoom(roomId, `Yeni Kelime soruldu! (Zorluk: ${room.difficulty}) Harf sayısı: ${nextWord.word.length}. Süre başladı!`, "info");
      } else {
        // Safe fallback: end game
        room.status = "FINISHED";
        room.activeWord = null;
        room.wordHunt = null;
        emitSoundToRoom(roomId, "gameover");
        emitAlertToRoom(roomId, "Oyun Bitti! Şampiyonluk podyumundaki kazananları tebrik ederiz!", "success");
        broadcastToRoom(roomId);
        return;
      }
    } else {
      // Word Hunt
      const huntRounds = roomWordHuntRounds.get(roomId);
      if (huntRounds && huntRounds[idx]) {
        const nextHunt = huntRounds[idx];
        room.timer = 50; // 50 seconds to find many anagram options!
        room.wordHunt = {
          letters: nextHunt.letters,
          minWordLength: nextHunt.minWordLength,
        };
        emitAlertToRoom(roomId, `Karışık Harfler Geldi! (Zorluk: ${room.difficulty}) Harfler: ${nextHunt.letters.join(" ")}. En az ${nextHunt.minWordLength} harfli Türkçe kelimeler üretin! Süre başladı!`, "info");
      } else {
        // Safe fallback: end game
        room.status = "FINISHED";
        room.activeWord = null;
        room.wordHunt = null;
        emitSoundToRoom(roomId, "gameover");
        emitAlertToRoom(roomId, "Oyun Bitti! Şampiyonluk podyumundaki kazananları tebrik ederiz!", "success");
        broadcastToRoom(roomId);
        return;
      }
    }

    emitSoundToRoom(roomId, "start");
    broadcastToRoom(roomId);
  }
}

// WS Connection Upgrades
wss.on("connection", (ws: WebSocket) => {
  ws.on("message", async (rawMsg: string) => {
    try {
      const msg = JSON.parse(rawMsg) as ClientMessage;

      switch (msg.type) {
        case "CREATE_ROOM": {
          const { playerId, playerName } = msg.payload;

          let roomId;
          do {
            roomId = Math.random().toString(36).substring(2, 6).toUpperCase();
          } while (rooms.has(roomId));

          const newRoom: Room = {
            roomId,
            status: "LOBBY",
            gameMode: "KLASİK", // Default
            difficulty: "KOLAY",
            players: [
              {
                id: playerId,
                name: playerName.trim() || `Yarışmacı - ${Math.floor(100 + Math.random() * 900)}`,
                score: 0,
                isActive: true,
                isHost: true,
              },
            ],
            activeWordIndex: 0,
            totalWords: 9, // Structured difficulty setup (3 Easy, 3 Medium, 3 Hard)
            activeWord: null,
            wordHunt: null,
            timer: 0,
            roundGuesses: [],
            wordHuntRoundGuesses: [],
            lastActive: Date.now(),
          };

          rooms.set(roomId, newRoom);

          wsConnections.set(ws, { roomId, playerId });
          ws.send(JSON.stringify({ type: "ROOM_STATE", payload: { room: newRoom, activeWordString: null } }));
          break;
        }

        case "JOIN_ROOM": {
          const { roomId, playerId, playerName } = msg.payload;
          const cleanRoomId = roomId.trim().toUpperCase();
          const room = rooms.get(cleanRoomId);

          if (!room) {
            ws.send(JSON.stringify({ type: "ERROR", payload: { message: "Oda kodu geçersiz! Lütfen kontrol edin." } }));
            return;
          }

          // Reset abandoned or empty rooms to lobby state to avoid lockout loops
          const activeCount = room.players.filter(p => p.isActive).length;
          if (activeCount === 0) {
            room.status = "LOBBY";
            room.players = [];
            room.activeWordIndex = 0;
            room.activeWord = null;
            room.wordHunt = null;
            room.roundGuesses = [];
            room.wordHuntRoundGuesses = [];
          }

          wsConnections.set(ws, { roomId: cleanRoomId, playerId });

          let player = room.players.find(p => p.id === playerId);
          if (player) {
            player.isActive = true;
            if (playerName.trim()) player.name = playerName.trim();
            emitAlertToRoom(cleanRoomId, `${player.name} yarışmaya yeniden katıldı.`, "info");
          } else {
            if (room.status !== "LOBBY") {
              ws.send(JSON.stringify({ type: "ERROR", payload: { message: "Oyun çoktan başladı! Lobiye şu an giremezsiniz." } }));
              return;
            }

            const isHost = room.players.length === 0;
            player = {
              id: playerId,
              name: playerName.trim() || `Yarışmacı #${Math.floor(100 + Math.random() * 899)}`,
              score: 0,
              isActive: true,
              isHost,
            };
            room.players.push(player);
            emitAlertToRoom(cleanRoomId, `${player.name} lobiye giriş yaptı.`, "info");
          }

          broadcastToRoom(cleanRoomId);
          break;
        }

        case "SET_GAME_MODE": {
          const { gameMode } = msg.payload;
          const conn = wsConnections.get(ws);
          if (!conn) return;

          const room = rooms.get(conn.roomId);
          if (!room || room.status !== "LOBBY") return;

          room.gameMode = gameMode;
          emitAlertToRoom(conn.roomId, `Yönetici oyun modunu değiştirdi: ${gameMode === "KLASİK" ? "Klasik Tahmin" : "Harflerden Kelime Avı"}`, "info");
          broadcastToRoom(conn.roomId);
          break;
        }

        case "START_GAME": {
          const { playerId } = msg.payload;
          const conn = wsConnections.get(ws);
          if (!conn) return;

          const room = rooms.get(conn.roomId);
          if (!room) return;

          const player = room.players.find(p => p.id === playerId);
          if (!player || !player.isHost) {
            ws.send(JSON.stringify({ type: "ERROR", payload: { message: "Sadece oda kurucusu oyunu başlatabilir!" } }));
            return;
          }

          // Build dictionary list for current game session (9 rounds)
          room.activeWordIndex = 0;
          room.difficulty = "KOLAY";
          room.status = "PLAYING";
          room.roundGuesses = [];
          room.wordHuntRoundGuesses = [];

          if (room.gameMode === "KLASİK") {
            const classicWords = generateClassicGameWords();
            roomClassicWords.set(conn.roomId, classicWords);

            const firstWord = classicWords[0];
            room.timer = 45;
            room.activeWord = {
              question: firstWord.question,
              wordLength: firstWord.word.length,
              revealedLetters: new Array(firstWord.word.length).fill(false),
              potentialPoints: firstWord.word.length * 10,
              revealedWord: "_".repeat(firstWord.word.length),
            };
            room.wordHunt = null;

            emitAlertToRoom(conn.roomId, "Klasik harf tahmin oyunu başladı! İlk soru geliyor, başarılar!", "success");
          } else {
            // Word Hunt (Kelime Avı) Mode Anagram generation
            const huntRounds = generateWordHuntRounds();
            roomWordHuntRounds.set(conn.roomId, huntRounds);

            const firstHunt = huntRounds[0];
            room.timer = 50;
            room.wordHunt = {
              letters: firstHunt.letters,
              minWordLength: firstHunt.minWordLength,
            };
            room.activeWord = null;

            emitAlertToRoom(conn.roomId, "Kelime Avı oyunu başladı! Verilen harflerle en uzun ve en çok Türkçe kelimeleri bulun!", "success");
          }

          emitSoundToRoom(conn.roomId, "start");
          broadcastToRoom(conn.roomId);
          break;
        }

        case "REVEAL_LETTER": {
          const { playerId } = msg.payload;
          const conn = wsConnections.get(ws);
          if (!conn) return;

          const room = rooms.get(conn.roomId);
          if (!room || room.status !== "PLAYING" || room.gameMode !== "KLASİK" || !room.activeWord) return;

          const unrevealedIndices: number[] = [];
          room.activeWord.revealedLetters.forEach((v, index) => {
            if (!v) unrevealedIndices.push(index);
          });

          if (unrevealedIndices.length > 1) {
            const player = room.players.find(p => p.id === playerId);
            const pName = player ? player.name : "Bir yarışmacı";

            const rIdx = unrevealedIndices[Math.floor(Math.random() * unrevealedIndices.length)];
            room.activeWord.revealedLetters[rIdx] = true;

            // Reduce potential word points
            room.activeWord.potentialPoints = Math.max(0, room.activeWord.potentialPoints - 10);

            const classicWords = roomClassicWords.get(conn.roomId);
            if (classicWords) {
              const currentClassic = classicWords[room.activeWordIndex].word;
              let builtStr = "";
              for (let i = 0; i < currentClassic.length; i++) {
                builtStr += room.activeWord.revealedLetters[i] ? currentClassic[i] : "_";
              }
              room.activeWord.revealedWord = builtStr;
            }

            emitSoundToRoom(conn.roomId, "letter");
            emitAlertToRoom(conn.roomId, `${pName} harf istedi! Maksimum kazanılabilecek puan azaldı!`, "info");
            broadcastToRoom(conn.roomId);
          } else {
            ws.send(JSON.stringify({ type: "ERROR", payload: { message: "Son harf alınamaz! Tahmin etmelisiniz!" } }));
          }
          break;
        }

        case "SUBMIT_GUESS": {
          const { playerId, guess } = msg.payload;
          const conn = wsConnections.get(ws);
          if (!conn) return;

          const room = rooms.get(conn.roomId);
          if (!room || room.status !== "PLAYING") return;

          const player = room.players.find(p => p.id === playerId);
          if (!player) return;

          const cleanGuess = guess.trim();

          if (room.gameMode === "KLASİK") {
            // --- Classic Mode Validation ---
            const classicWords = roomClassicWords.get(conn.roomId);
            if (!classicWords || !room.activeWord) return;

            const targetWord = classicWords[room.activeWordIndex].word;
            const isCorrect = toTurkishLowerCase(cleanGuess) === toTurkishLowerCase(targetWord);

            room.roundGuesses.push({
              playerId,
              name: player.name,
              guess: cleanGuess,
              isCorrect,
            });

            if (isCorrect) {
              const pts = room.activeWord.potentialPoints;
              player.score += pts;

              // Deduct 2 points from other active players who did NOT guess the word
              let penalizedCouunt = 0;
              room.players.forEach(p => {
                if (p.isActive && p.id !== playerId) {
                  p.score -= 2;
                  penalizedCouunt++;
                }
              });

              emitSoundToRoom(conn.roomId, "correct");
              
              if (penalizedCouunt > 0) {
                emitAlertToRoom(
                  conn.roomId, 
                  `${player.name} DOĞRU TAHMİN ETTİ! (+${pts} Puan). Bilemeyen diğer aktif yarışmacılardan 2 puan kesildi! Kelime: "${targetWord}"`, 
                  "success"
                );
              } else {
                emitAlertToRoom(
                  conn.roomId, 
                  `${player.name} DOĞRU TAHMİN ETTİ! (+${pts} Puan) Kelime: "${targetWord}"`, 
                  "success"
                );
              }

              room.status = "ROUND_END";
              room.activeWord.revealedLetters = room.activeWord.revealedLetters.map(() => true);
              room.activeWord.revealedWord = targetWord;

              broadcastToRoom(conn.roomId);

              setTimeout(() => {
                advanceRound(conn.roomId);
              }, 4500);
            } else {
              emitSoundToRoom(conn.roomId, "wrong");
              emitAlertToRoom(conn.roomId, `${player.name} yanlış tahminde bulundu: "${cleanGuess}"`, "warning");
              broadcastToRoom(conn.roomId);
            }

          } else {
            // --- Word Hunt (Kelime Avı) Mode Validation ---
            const huntPoolList = roomWordHuntRounds.get(conn.roomId);
            if (!huntPoolList || !room.wordHunt) return;

            const activeHunt = huntPoolList[room.activeWordIndex];

            const cleanLowerGuess = toTurkishLowerCase(cleanGuess);
            const cleanUpperGuess = toTurkishUpperCase(cleanGuess);

            // 1. One word limit check per round per player to avoid spamming
            const alreadyWonThisRound = room.wordHuntRoundGuesses.some(
              g => g.playerId === playerId
            );
            if (alreadyWonThisRound) {
              ws.send(JSON.stringify({ type: "ERROR", payload: { message: "Bu el zaten bir kelime buldunuz! Sıradaki eli bekleyin." } }));
              emitSoundToRoom(conn.roomId, "wrong");
              return;
            }

            // 2. Letters pool analysis with detailed error messages (including character counts feedback)
            const mismatchError = getLetterMismatchError(cleanUpperGuess, room.wordHunt.letters);
            if (mismatchError) {
              ws.send(JSON.stringify({ type: "ERROR", payload: { message: mismatchError } }));
              emitSoundToRoom(conn.roomId, "wrong");
              return;
            }

            // 3. Minimum word length constraint
            const meetsMinLen = cleanUpperGuess.length >= room.wordHunt.minWordLength;
            if (!meetsMinLen) {
              ws.send(JSON.stringify({ type: "ERROR", payload: { message: `Bulduğunuz kelime en az ${room.wordHunt.minWordLength} harfli olmalıdır!` } }));
              emitSoundToRoom(conn.roomId, "wrong");
              return;
            }

            // 4. Word claimed check (prevent duplicates in the same round)
            const wordAlreadyClaimed = room.wordHuntRoundGuesses.some(
              g => toTurkishLowerCase(g.word) === cleanLowerGuess
            );
            if (wordAlreadyClaimed) {
              ws.send(JSON.stringify({ type: "ERROR", payload: { message: `"${cleanUpperGuess}" kelimesi bu el zaten başkası veya sizin tarafınızdan bulundu! Başka bir sözcük bulun.` } }));
              emitSoundToRoom(conn.roomId, "wrong");
              return;
            }

            // 5. Check if valid according to local lists or verified via Gemini
            let isValid = activeHunt.validWords.some(validW => toTurkishLowerCase(validW) === cleanLowerGuess);

            if (!isValid) {
              console.log(`Checking hypothetical Turkish word "${cleanUpperGuess}" via Gemini fallback...`);
              try {
                const response = await ai.models.generateContent({
                  model: "gemini-3.5-flash",
                  contents: `Determine if the string "${cleanUpperGuess}" is a real, valid, grammatically correct and meaningful standard Turkish word (such as a standard noun, verb first-person/infinitive, adjective, etc.).
It must NOT be random gibberish, slang, half-words, or abbreviations. Examples of legitimate words: "PİYON", "ELMA", "KALEM", "SABUN", "PERDE", "DENİZ".
Respond EXACTLY in JSON format with a single boolean property 'valid': { "valid": true } or { "valid": false }`,
                  config: {
                    responseMimeType: "application/json",
                  }
                });
                let resultText = response.text?.trim() || "{}";
                if (resultText.startsWith("```")) {
                  resultText = resultText.replace(/```(json)?/g, "").trim();
                }
                const parsedResult = JSON.parse(resultText);
                if (parsedResult && parsedResult.valid === true) {
                  isValid = true;
                  // Add dynamically to validWords list so it's cached for all players in this session
                  activeHunt.validWords.push(cleanUpperGuess);
                  console.log(`[Gemini] "${cleanUpperGuess}" is verified as a valid Turkish word! Adding to session dictionary.`);
                }
              } catch (error) {
                console.error("Gemini fallback check failure:", error);
              }
            }

            if (!isValid) {
              ws.send(JSON.stringify({ type: "ERROR", payload: { message: `"${cleanUpperGuess}" Türkçe sözlükte bulunamadı veya geçerli bir kelime değil!` } }));
              emitSoundToRoom(conn.roomId, "wrong");
              return;
            }

            // Word is valid and a new submission! Calculate points: length of word * 5
            const wordPoints = cleanGuess.length * 5;

            // Check if this is the FIRST valid submission among ANY player in this round for Speed Bonus
            const isFirstOverall = room.wordHuntRoundGuesses.length === 0;

            // Speed Factor calculation (Fastest submission gets +5 speed bonus points)
            const ptsAwarded = isFirstOverall ? (wordPoints + 5) : wordPoints;

            player.score += ptsAwarded;

            // Log submission
            room.wordHuntRoundGuesses.push({
              playerId,
              name: player.name,
              word: cleanGuess.toUpperCase(),
              points: ptsAwarded,
              isFastest: isFirstOverall,
              length: cleanGuess.length,
              timeTaken: room.timer,
            });

            emitSoundToRoom(conn.roomId, "correct");
            if (isFirstOverall) {
              emitAlertToRoom(
                conn.roomId,
                `${player.name} HIZ BONUSU İLE KELİME BULDU! (+${ptsAwarded} Puan) Kelime: "${cleanGuess.toUpperCase()}"`,
                "success"
              );
            } else {
              emitAlertToRoom(
                conn.roomId,
                `${player.name} yeni kelime buldu: "${cleanGuess.toUpperCase()}" (+${ptsAwarded} Puan)`,
                "success"
              );
            }

            broadcastToRoom(conn.roomId);
          }
          break;
        }

        case "KICK_PLAYER": {
          const { hostPlayerId, playerToKickId } = msg.payload;
          const conn = wsConnections.get(ws);
          if (!conn) return;

          const room = rooms.get(conn.roomId);
          if (!room) return;

          const host = room.players.find(p => p.id === hostPlayerId);
          if (!host || !host.isHost) return;

          const targetPlayerIdx = room.players.findIndex(p => p.id === playerToKickId);
          if (targetPlayerIdx !== -1) {
            const kickedName = room.players[targetPlayerIdx].name;
            room.players.splice(targetPlayerIdx, 1);
            emitAlertToRoom(conn.roomId, `${kickedName} odadan atıldı.`, "warning");

            for (const [socket, info] of wsConnections.entries()) {
              if (info.roomId === conn.roomId && info.playerId === playerToKickId) {
                socket.send(JSON.stringify({ type: "ERROR", payload: { message: "Yönetici tarafından odadan çıkarıldınız!" } }));
                wsConnections.delete(socket);
                socket.close();
              }
            }
            broadcastToRoom(conn.roomId);
          }
          break;
        }

        case "LEAVE_ROOM": {
          const { playerId } = msg.payload;
          handlePlayerCleanup(ws, playerId);
          break;
        }
      }
    } catch (e) {
      console.warn("ws JSON parsing error:", e);
    }
  });

  ws.on("close", () => {
    const connInfo = wsConnections.get(ws);
    if (connInfo) {
      const { roomId, playerId } = connInfo;
      const room = rooms.get(roomId);
      if (room) {
        const player = room.players.find(p => p.id === playerId);
        if (player) {
          player.isActive = false;
          emitAlertToRoom(roomId, `${player.name} bağlantısı koptu (çevrimdışı).`, "info");
        }
        broadcastToRoom(roomId);
      }
      wsConnections.delete(ws);
    }
  });
});

// Remove / disconnect cleanup
function handlePlayerCleanup(ws: WebSocket, playerId: string) {
  const conn = wsConnections.get(ws);
  if (!conn) return;

  const { roomId } = conn;
  const room = rooms.get(roomId);
  if (room) {
    const playerIdx = room.players.findIndex(p => p.id === playerId);
    if (playerIdx !== -1) {
      const pName = room.players[playerIdx].name;
      const wasHost = room.players[playerIdx].isHost;

      room.players.splice(playerIdx, 1);
      emitAlertToRoom(roomId, `${pName} odadan ayrıldı.`, "info");

      if (wasHost && room.players.length > 0) {
        const firstActive = room.players.find(p => p.isActive) || room.players[0];
        firstActive.isHost = true;
        emitAlertToRoom(roomId, `${firstActive.name} yeni oda yöneticisi oldu!`, "success");
      }
    }
    broadcastToRoom(roomId);
  }
  wsConnections.delete(ws);
}

// REST health check
app.get("/api/health", (req, res) => {
  res.json({ status: "healthy", activeRoomsCount: rooms.size });
});

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  server.on("upgrade", (request, socket, head) => {
    wss.handleUpgrade(request, socket, head, (ws) => {
      wss.emit("connection", ws, request);
    });
  });

  server.listen(PORT, "0.0.0.0", () => {
    console.log(`Server: Running natively on port http://localhost:${PORT}`);
  });
}

startServer();
