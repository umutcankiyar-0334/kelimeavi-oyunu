import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "motion/react";
import {
  Tv,
  Volume2,
  VolumeX,
  Users,
  CheckCircle,
  AlertCircle,
  X,
  Crown,
  Play,
  Send,
  Copy,
  Plus,
  LogOut,
  HelpCircle,
  Trophy,
  Volume1,
  RotateCcw,
  Sparkles,
  ChevronRight,
  Sparkle,
  Bookmark,
  Hash,
  Dribbble,
  Keyboard,
  Compass
} from "lucide-react";
import { audio } from "./audio";
import { Room, Player, ServerMessage, GameFeedMessage, GameMode, WordHuntGuess } from "./types";

export default function App() {
  // Player Local Credentials
  const [playerId, setPlayerId] = useState<string>("");
  const [playerName, setPlayerName] = useState<string>("");
  const [roomCodeInput, setRoomCodeInput] = useState<string>("");
  const [guessInput, setGuessInput] = useState<string>("");

  // Game Room State
  const [room, setRoom] = useState<Room | null>(null);
  const [activeWordString, setActiveWordString] = useState<string | null>(null);
  const [isConnected, setIsConnected] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Auto-dismiss top error banner notifications after 4 seconds so they do not stay indefinitely
  useEffect(() => {
    if (errorMessage) {
      const timer = setTimeout(() => {
        setErrorMessage(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [errorMessage]);

  // Audio mute triggers
  const [muteSfx, setMuteSfx] = useState<boolean>(false);
  const [muteBgm, setMuteBgm] = useState<boolean>(false);
  const [volumeSfx, setVolumeSfx] = useState<number>(0.5);
  const [volumeBgm, setVolumeBgm] = useState<number>(0.3);
  const [showAudioMenu, setShowAudioMenu] = useState<boolean>(false);

  // General state
  const [logs, setLogs] = useState<GameFeedMessage[]>([]);
  const [copied, setCopied] = useState<boolean>(false);
  const [localLetters, setLocalLetters] = useState<string[]>([]);

  // Refs
  const socketRef = useRef<WebSocket | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const chatBottomRef = useRef<HTMLDivElement | null>(null);

  // Initialize Player ID and Name from localStorage on mount
  useEffect(() => {
    let savedId = localStorage.getItem("kelime_oyunu_player_id");
    if (!savedId) {
      savedId = "player_" + Math.random().toString(36).substring(2, 9);
      localStorage.setItem("kelime_oyunu_player_id", savedId);
    }
    setPlayerId(savedId);

    const savedName = localStorage.getItem("kelime_oyunu_player_name");
    if (savedName) {
      setPlayerName(savedName);
    }

    // Auto-detect room parameter from URL link sharing
    const params = new URLSearchParams(window.location.search);
    const roomFromUrl = params.get("room");
    if (roomFromUrl) {
      setRoomCodeInput(roomFromUrl.toUpperCase());
    }

    // Load initial audio settings
    setMuteSfx(audio.sfxMuted);
    setMuteBgm(audio.bgmMuted);
    setVolumeSfx(audio.sfxVolume);
    setVolumeBgm(audio.bgmVolume);
  }, []);

  // Sync mute state changes to Audio Engine
  const toggleSfx = () => {
    const nextState = !muteSfx;
    setMuteSfx(nextState);
    audio.setSfxMuted(nextState);
  };

  const toggleBgm = () => {
    const nextState = !muteBgm;
    setMuteBgm(nextState);
    audio.setBgmMuted(nextState);
  };

  const handleSfxVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolumeSfx(val);
    audio.setSfxVolume(val);
  };

  const handleBgmVolume = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = parseFloat(e.target.value);
    setVolumeBgm(val);
    audio.setBgmVolume(val);
  };

  // Focus input helper
  const focusGuessInput = () => {
    if (inputRef.current) {
      setTimeout(() => {
        inputRef.current?.focus();
      }, 60);
    }
  };

  // Auto-focus input on game status changes or level changes
  useEffect(() => {
    if (room && (room.status === "PLAYING" || room.status === "ROUND_END")) {
      focusGuessInput();
    }
  }, [room?.activeWordIndex, room?.status, room?.activeWord?.revealedWord, room?.wordHunt?.letters]);

  // Sync Word Hunt scramble letters to local display order state
  useEffect(() => {
    if (room?.wordHunt?.letters) {
      setLocalLetters([...room.wordHunt.letters]);
    } else {
      setLocalLetters([]);
    }
  }, [room?.activeWordIndex, room?.status, room?.wordHunt?.letters?.join(",")]);

  const handleLocalShuffle = () => {
    setLocalLetters(prev => {
      const arr = [...prev];
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      return arr;
    });
    audio.playLetter();
  };

  // Global keyboard listener to capture direct keystrokes and focus/type automatically
  useEffect(() => {
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      // Ignore modifier keys and other control keys
      if (e.ctrlKey || e.metaKey || e.altKey || e.key === "Escape" || e.key === "Tab") {
        return;
      }
      
      // If we are currently active on some other input (such as playerName or roomCodeInput), don't hijack!
      if (document.activeElement && (document.activeElement.tagName === "INPUT" || document.activeElement.tagName === "TEXTAREA")) {
        return;
      }

      // If active room is playing, try to focus input field so keystrokes type directly!
      if (room && room.status === "PLAYING" && inputRef.current) {
        if (e.key.length === 1 || e.key === "Backspace") {
          inputRef.current.focus();
        }
      }
    };

    window.addEventListener("keydown", handleGlobalKeyDown);
    return () => {
      window.removeEventListener("keydown", handleGlobalKeyDown);
    };
  }, [room?.status]);

  // Connect to WebSocket Server
  const connectToServer = (action: { type: "CREATE" } | { type: "JOIN"; targetRoomId: string }) => {
    if (!playerName.trim()) {
      setErrorMessage("Yarışmaya başlamak için lütfen adınızı veya rumuzunuzu giriniz!");
      return;
    }
    setErrorMessage(null);
    localStorage.setItem("kelime_oyunu_player_name", playerName.trim());

    // Clean up any old socket
    if (socketRef.current) {
      socketRef.current.close();
    }

    const proto = window.location.protocol === "https:" ? "wss:" : "ws:";
    const host = window.location.host;
    const wsUrl = `${proto}//${host}`;

    const socket = new WebSocket(wsUrl);
    socketRef.current = socket;

    socket.onopen = () => {
      setIsConnected(true);
      if (action.type === "CREATE") {
        socket.send(
          JSON.stringify({
            type: "CREATE_ROOM",
            payload: { playerId, playerName: playerName.trim() }
          })
        );
      } else {
        socket.send(
          JSON.stringify({
            type: "JOIN_ROOM",
            payload: { roomId: action.targetRoomId, playerId, playerName: playerName.trim() }
          })
        );
      }
    };

    socket.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data) as ServerMessage;

        switch (msg.type) {
          case "ROOM_STATE": {
            const { room: nextRoom, activeWordString: wordsReveal } = msg.payload;
            setRoom(nextRoom);
            if (wordsReveal) {
              setActiveWordString(wordsReveal);
            } else {
              setActiveWordString(null);
            }
            
            // Sync current URL query parameters without reloading
            const newUrl = `${window.location.protocol}//${window.location.host}${window.location.pathname}?room=${nextRoom.roomId}`;
            window.history.replaceState({ path: newUrl }, "", newUrl);
            break;
          }

          case "ERROR": {
            setErrorMessage(msg.payload.message);
            break;
          }

          case "ALERT": {
            const alertText = msg.payload.text;
            
            setLogs((prev) => [
              ...prev,
              {
                id: "log_" + Date.now() + "_" + Math.random(),
                type: msg.payload.alertType === "success" ? "correct" : "system",
                text: alertText,
                timestamp: Date.now()
              }
            ]);
            break;
          }

          case "SOUND": {
            const tone = msg.payload.soundType;
            if (tone === "correct") audio.playCorrect();
            else if (tone === "wrong") audio.playWrong();
            else if (tone === "letter") audio.playLetter();
            else if (tone === "tick") audio.playTick();
            else if (tone === "gameover") {
              audio.playGameOver();
              audio.stopBGM();
            } else if (tone === "start") {
              audio.playStart();
              audio.stopBGM();
              audio.startBGM();
            }
            break;
          }
        }
      } catch (e) {
        console.warn("Lobby state parsing error:", e);
      }
    };

    socket.onclose = () => {
      setIsConnected(false);
    };

    socket.onerror = (e) => {
      console.error("Socket error connection:", e);
      setErrorMessage("Bağlantı hatası oluştu! Sunucuya bağlanılamadı.");
      setIsConnected(false);
    };
  };

  // Scroll logs tray automatically
  useEffect(() => {
    if (chatBottomRef.current) {
      chatBottomRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [logs]);

  // Handle exiting room
  const handleLeaveRoom = () => {
    if (socketRef.current) {
      socketRef.current.send(
        JSON.stringify({
          type: "LEAVE_ROOM",
          payload: { playerId }
        })
      );
      socketRef.current.close();
    }
    setRoom(null);
    setActiveWordString(null);
    setLogs([]);
    audio.stopBGM();
    const cleanupUrl = `${window.location.protocol}//${window.location.host}${window.location.pathname}`;
    window.history.replaceState({ path: cleanupUrl }, "", cleanupUrl);
  };

  // Action: Create fresh game show
  const handleCreateRoom = () => {
    connectToServer({ type: "CREATE" });
  };

  // Action: Connect to pre-existing lobby
  const handleJoinRoom = () => {
    if (!roomCodeInput.trim()) {
      setErrorMessage("Lütfen katılmak istediğiniz odanın 4 haneli kodunu giriniz!");
      return;
    }
    connectToServer({ type: "JOIN", targetRoomId: roomCodeInput.trim().toUpperCase() });
  };

  // Action: Set Game Mode (Host Only)
  const handleSetGameMode = (selectedMode: GameMode) => {
    if (socketRef.current && room && isHost) {
      socketRef.current.send(
        JSON.stringify({
          type: "SET_GAME_MODE",
          payload: { gameMode: selectedMode }
        })
      );
    }
  };

  // Action: Start game round
  const handleStartGame = () => {
    if (socketRef.current && room) {
      socketRef.current.send(
        JSON.stringify({
          type: "START_GAME",
          payload: { playerId }
        })
      );
    }
  };

  // Action: Ask for letter hint (-10 points value)
  const handleRequestLetter = () => {
    if (socketRef.current && room && room.status === "PLAYING") {
      socketRef.current.send(
        JSON.stringify({
          type: "REVEAL_LETTER",
          payload: { playerId }
        })
      );
    }
  };

  // Action: Submit response guess
  const handleGuessSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guessInput.trim() || !socketRef.current || !room || room.status !== "PLAYING") return;

    socketRef.current.send(
      JSON.stringify({
        type: "SUBMIT_GUESS",
        payload: { playerId, guess: guessInput.trim().toUpperCase() }
      })
    );
    setGuessInput("");
    focusGuessInput();
  };

  // Helper: Append letter tile click to input (Tactile for Word Hunt)
  const handleAppendLetterChar = (char: string) => {
    if (room?.status !== "PLAYING") return;
    setGuessInput((prev) => prev + char.toUpperCase());
    focusGuessInput();
  };

  // Action: Kick player
  const handleKickPlayer = (playerToKickId: string) => {
    if (socketRef.current && room) {
      socketRef.current.send(
        JSON.stringify({
          type: "KICK_PLAYER",
          payload: { hostPlayerId: playerId, playerToKickId }
        })
      );
    }
  };

  // Helper: Copy Room Link URL for quick invite
  const copyRoomInviteLink = () => {
    if (!room) return;
    const inviteLink = `${window.location.protocol}//${window.location.host}${window.location.pathname}?room=${room.roomId}`;
    navigator.clipboard.writeText(inviteLink).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  };

  const isHost = room?.players.find((p) => p.id === playerId)?.isHost || false;
  const selfPlayer = room?.players.find((p) => p.id === playerId);

  // Filter self player's correct submissions in Word Hunt current round
  const selfWordHuntGuesses = room?.wordHuntRoundGuesses.filter(g => g.playerId === playerId) || [];

  return (
    <div className="min-h-screen text-gray-100 flex flex-col justify-between font-sans selection:bg-amber-400 selection:text-slate-950 relative overflow-x-hidden bg-[#0a0d18]">
      
      {/* Dynamic Background Gradients */}
      <div className="absolute top-0 right-1/4 w-80 h-80 bg-blue-900/10 rounded-full filter blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 left-1/4 w-96 h-96 bg-amber-500/5 rounded-full filter blur-3xl pointer-events-none" />

      {/* Main Header */}
      <header className="border-b border-gray-800 bg-[#070912]/95 backdrop-blur-md sticky top-0 z-20 px-4 py-3.5 sm:px-6">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-br from-amber-500 to-amber-300 p-2 rounded-lg text-slate-950 shadow-md shadow-amber-500/10 hover:rotate-12 transition-transform">
              <Tv className="w-5.5 h-5.5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold tracking-tight text-white sm:text-base">
                  KELİME STÜDYOSU
                </span>
                <span className="hidden sm:inline bg-amber-400/10 text-amber-400 text-[10px] font-extrabold px-2 py-0.5 rounded border border-amber-400/20">
                  REALTIME
                </span>
              </div>
              <p className="text-[10px] text-gray-400 font-medium tracking-wide uppercase">
                {room ? `Oda: ${room.roomId}` : "Arkadaşlarınla Canlı Türkçe Kelime Yarışı"}
              </p>
            </div>
          </div>

          {/* Sfx / Volume Control Panel */}
          <div className="flex items-center gap-2 relative">
            <button
              onClick={() => setShowAudioMenu(!showAudioMenu)}
              className="flex items-center gap-2 px-3 py-2 rounded-lg border border-gray-800 bg-[#0e1222] text-xs text-gray-300 hover:text-amber-400 hover:border-amber-500 transition-all cursor-pointer"
            >
              {muteSfx ? <VolumeX className="w-4 h-4 text-rose-500" /> : <Volume2 className="w-4 h-4 text-emerald-400 animate-pulse" />}
              <span className="hidden sm:inline font-semibold">Ses Ayarları</span>
            </button>

            {/* Audio Dropdown */}
            <AnimatePresence>
              {showAudioMenu && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 10 }}
                  className="absolute right-0 top-11 w-64 p-4 rounded-xl border border-gray-800 bg-[#121626] shadow-2xl z-50 text-sm"
                >
                  <div className="flex items-center justify-between border-b border-gray-800 pb-2 mb-3">
                    <h4 className="font-semibold text-amber-400">Efekt & Müzik Seviyesi</h4>
                    <button onClick={() => setShowAudioMenu(false)} className="text-gray-400 hover:text-white">
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {/* BGM Volume */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-gray-300">Fon Müziği</span>
                        <button
                          onClick={toggleBgm}
                          className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                            muteBgm ? "bg-rose-500/20 text-rose-400" : "bg-emerald-500/20 text-emerald-400"
                          }`}
                        >
                          {muteBgm ? "Kapalı" : "Açık"}
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <Volume1 className="w-4 h-3.5 text-gray-400" />
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          value={volumeBgm}
                          onChange={handleBgmVolume}
                          className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                        />
                        <Volume2 className="w-4 h-3.5 text-gray-400" />
                      </div>
                    </div>

                    {/* SFX Volume */}
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-medium text-gray-300">Ses Efektleri</span>
                        <button
                          onClick={toggleSfx}
                          className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wider ${
                            muteSfx ? "bg-rose-500/20 text-rose-400" : "bg-emerald-500/20 text-emerald-400"
                          }`}
                        >
                          {muteSfx ? "Kapalı" : "Açık"}
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <Volume1 className="w-4 h-3.5 text-gray-400" />
                        <input
                          type="range"
                          min="0"
                          max="1"
                          step="0.1"
                          value={volumeSfx}
                          onChange={handleSfxVolume}
                          className="w-full h-1.5 bg-gray-800 rounded-lg appearance-none cursor-pointer accent-amber-500"
                        />
                        <Volume2 className="w-4 h-3.5 text-gray-400" />
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {room && (
              <button
                onClick={handleLeaveRoom}
                className="p-1 px-3 py-2 rounded-lg border border-rose-950 bg-rose-950/20 text-xs text-rose-300 hover:bg-rose-900/30 transition-all flex items-center gap-1 cursor-pointer font-bold"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Lobiden Ayrıl</span>
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Main Dynamic View Block */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 flex flex-col justify-start relative z-10">
        
        {/* Offline reconnection banner */}
        {!isConnected && room && (
          <div className="bg-rose-950/80 border border-rose-800 text-rose-200 px-4 py-3 rounded-xl text-xs flex items-center justify-between mb-4 shadow-lg animate-pulse">
            <div className="flex items-center gap-2 gap-x-3">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>Bağlantı koptu! Lütfen bağlantınızı kontrol edin. Oyunu korumak için tekrar bağlanılıyor...</span>
            </div>
            <button
              onClick={() => connectToServer({ type: "JOIN", targetRoomId: room.roomId })}
              className="text-xs font-bold underline text-rose-300 hover:text-white shrink-0 ml-2"
            >
              YENİDEN BAĞLAN
            </button>
          </div>
        )}

        {/* Global Action Errors banner */}
        {errorMessage && (
          <div className="bg-rose-950/80 border border-rose-850 text-rose-200 p-3 px-4 rounded-xl text-sm flex items-center justify-between gap-3 mb-4 shadow-lg border-l-4 border-l-rose-500">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button onClick={() => setErrorMessage(null)} className="text-gray-400 hover:text-white shrink-0">
              <X className="w-4 h-4" />
            </button>
          </div>
        )}

        <AnimatePresence mode="wait">
          
          {/* SCREEN 1: Setup View (Create / Join Room) */}
          {!room && (
            <motion.div
              key="setup"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 my-auto py-6"
            >
              {/* Play Guide */}
              <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
                <div>
                  <div className="inline-flex items-center gap-2 bg-amber-400/10 text-amber-400 font-bold px-3 py-1 rounded-full text-xs border border-amber-400/20 mb-4 uppercase tracking-widest">
                    <Sparkles className="w-3.5 h-3.5 animate-spin" /> İKİ EĞLENCELİ MOD BİR ARADA!
                  </div>
                  <h2 className="text-3.5xl sm:text-5xl font-black text-amber-400 tracking-tight leading-none mb-4 uppercase">
                    Canlı Türkçe Kelime Yarışı
                  </h2>
                  <p className="text-slate-350 text-sm sm:text-base leading-relaxed">
                    Arkadaşlarınla beraber gerçek zamanlı yarışabileceğin eşsiz bir Türkçe kelime arenası! 
                    İster klasik soru-tanım tahmini, ister verilen rastgele karışık harflerden kelime avlama moduyla lobi kurup kozlarınızı paylaşın.
                  </p>
                </div>

                {/* Modes Features Guides */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 bg-[#0e1324] border border-gray-800 rounded-xl flex gap-3">
                    <Bookmark className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-sm text-gray-200">1. Klasik Kelime Oyunu</h4>
                      <p className="text-xs text-gray-400 leading-normal">
                        Verilen tanıma göre gizli kelimeyi en az harf alarak tahmin etmeye çalışın. Süre sonunda bilemeyen herkesten 2 puan düşer.
                      </p>
                    </div>
                  </div>
                  <div className="p-4 bg-[#0e1324] border border-gray-800 rounded-xl flex gap-3">
                    <Dribbble className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-sm text-gray-200">2. Karışık Harflerle Kelime Avı</h4>
                      <p className="text-xs text-gray-400 leading-normal">
                        Ekrana gelen karışık harflerden geçerli Türkçe kelimeleri üreterek gönderin! En uzun kelimeyi bulan ve en hızlı olan ekstra bonusları kapar.
                      </p>
                    </div>
                  </div>
                  <div className="p-4 bg-[#0e1324] border border-gray-800 rounded-xl flex gap-3">
                    <Trophy className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-sm text-gray-200">Artan Zorluk Sistemi</h4>
                      <p className="text-xs text-gray-400 leading-normal">
                        Her iki oyunda da turlar 3 aşamadan geçer: Önce 3 kolay tur, ardından 3 orta tur ve son olarak liyakatinizi ölçen 3 zor tur ile tamamlanır!
                      </p>
                    </div>
                  </div>
                  <div className="p-4 bg-[#0e1324] border border-gray-800 rounded-xl flex gap-3">
                    <Users className="w-5 h-5 text-sky-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="font-bold text-sm text-gray-200">Anında Davet & Paylaşım</h4>
                      <p className="text-xs text-gray-400 leading-normal">
                        Tek tıkla lobi davet linkini kopyalayıp Discord, WhatsApp veya oyun gruplarında paylaşarak anında beraber yarışın!
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Login Card */}
              <div className="lg:col-span-5 bg-[#0b0e1b] border border-gray-800 rounded-2xl p-6 sm:p-8 shadow-2xl relative">
                <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/5 rounded-full filter blur-xl pointer-events-none" />
                <h3 className="text-lg font-bold text-white mb-6 flex items-center gap-2 border-b border-gray-800 pb-3 uppercase tracking-wider">
                  <Tv className="w-4.5 h-4.5 text-amber-500" />
                  Yarışmacı Girişi
                </h3>

                <div className="space-y-6">
                  {/* Name Input */}
                  <div>
                    <label className="block text-xs uppercase font-bold tracking-wider text-gray-400 mb-2">
                      Rumuzunuz / Adınız
                    </label>
                    <input
                      type="text"
                      maxLength={16}
                      placeholder="Örn: KelimeAvcısı"
                      value={playerName}
                      onChange={(e) => setPlayerName(e.target.value)}
                      className="w-full bg-[#11162b] border border-gray-800 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all rounded-xl p-3 px-4 text-white text-sm outline-none font-medium placeholder-gray-600"
                    />
                  </div>

                  {/* Create or Join buttons */}
                  <div className="pt-2 border-t border-gray-800/60 flex flex-col gap-4">
                    
                    {/* Create Room */}
                    <button
                      onClick={handleCreateRoom}
                      className="w-full cursor-pointer bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-bold p-3.5 rounded-xl transition-all shadow-lg hover:shadow-amber-500/10 flex items-center justify-center gap-2 text-sm"
                    >
                      <Plus className="w-4 h-4" />
                      YENİ YARIŞMA LOBİSİ OLUŞTUR
                    </button>

                    <div className="relative flex py-1 items-center">
                      <div className="flex-grow border-t border-gray-800/80"></div>
                      <span className="flex-shrink mx-2 text-xs text-gray-500 font-bold uppercase">veya</span>
                      <div className="flex-grow border-t border-gray-800/80"></div>
                    </div>

                    {/* Join room with 4-letter code */}
                    <div className="space-y-2">
                      <label className="block text-xs uppercase font-bold tracking-wider text-gray-400 mb-1">
                        Arkadaşının Lobi Kodu
                      </label>
                      <div className="flex gap-2">
                        <input
                          type="text"
                          maxLength={6}
                          placeholder="KODU YAZ"
                          value={roomCodeInput}
                          onChange={(e) => setRoomCodeInput(e.target.value.toUpperCase())}
                          className="flex-1 bg-[#11162b] border border-gray-800 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all rounded-xl p-3 text-center text-white text-sm font-bold tracking-widest outline-none placeholder-gray-600 uppercase"
                        />
                        <button
                          onClick={handleJoinRoom}
                          className="bg-[#11162a] hover:bg-[#1a213e] hover:text-amber-300 border border-gray-800 hover:border-amber-500 transition-all text-white font-bold px-5 rounded-xl text-xs cursor-pointer tracking-wider"
                        >
                          LOBİYE KATIL
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* SCREEN 2: Lobby View (Waiting for room players + gameMode selector) */}
          {room && room.status === "LOBBY" && (
            <motion.div
              key="lobby"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-3xl w-full mx-auto bg-[#0b0e1b] border border-gray-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-6"
            >
              <div className="flex flex-col items-center text-center space-y-2">
                <div className="bg-amber-500/10 text-amber-400 p-3.5 rounded-full animate-bounce">
                  <Users className="w-7 h-7" />
                </div>
                <h3 className="text-2xl font-bold text-white tracking-tight">
                  Yarışma Davet Lobisi
                </h3>
                <p className="text-gray-400 text-xs sm:text-sm max-w-lg leading-relaxed">
                  İki oyun modu arasından dilediğinizi seçin. Lobiye arkadaşlarınızı çağırıp oyunu başlatabilirsiniz!
                </p>
              </div>

              {/* Share block */}
              <div className="bg-[#101427] border border-gray-800 p-4 rounded-xl flex items-center justify-between gap-3">
                <div>
                  <span className="block text-[10px] text-gray-400 font-bold uppercase tracking-wider">Lobi Giriş Kodu</span>
                  <span className="text-xl font-black text-amber-400 tracking-widest uppercase">{room.roomId}</span>
                </div>
                <button
                  onClick={copyRoomInviteLink}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-amber-500 hover:bg-amber-400 transition-all text-slate-950 font-bold text-xs cursor-pointer shadow-md shadow-amber-500/5 shrink-0"
                >
                  <Copy className="w-3.5 h-3.5" />
                  {copied ? "Kopyalandı!" : "Davet Linkini Kopyala"}
                </button>
              </div>

              {/* Game Mode Selector block */}
              <div className="space-y-3">
                <div className="flex items-center gap-2 px-1">
                  <Compass className="w-4 h-4 text-amber-400" />
                  <span className="text-xs uppercase font-extrabold text-amber-400 tracking-wider">OYUN MODUNU SEÇİN (Sadece Kurucu Değiştirebilir)</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Mode Card 1: Klasik */}
                  <div
                    onClick={() => isHost && handleSetGameMode("KLASİK")}
                    className={`p-4 rounded-xl border transition-all text-left relative ${
                      isHost ? "cursor-pointer" : ""
                    } ${
                      room.gameMode === "KLASİK"
                        ? "bg-amber-500/5 border-amber-500 shadow-lg shadow-amber-500/5"
                        : "bg-[#0d1020] border-gray-800 hover:border-gray-700"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-sm text-gray-200">1. Klasik Kelime Oyunu</h4>
                      {room.gameMode === "KLASİK" && (
                        <span className="bg-amber-500 text-slate-950 font-bold text-[9px] px-2 rounded uppercase tracking-wider">AKTİF</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 leading-normal mb-1">
                      Gizemli kelimenin tanımına bakarak harf tahmin etmece. Harf açıldıkça kazanacağınız puanlar azalmaktadır!
                    </p>
                    <span className="text-[10px] text-amber-300 font-bold uppercase tracking-wider block mt-2">
                      9 Tur • Kolaydan Zora Artış
                    </span>
                  </div>

                  {/* Mode Card 2: Kelime Avı */}
                  <div
                    onClick={() => isHost && handleSetGameMode("KELİME_AVI")}
                    className={`p-4 rounded-xl border transition-all text-left relative ${
                      isHost ? "cursor-pointer" : ""
                    } ${
                      room.gameMode === "KELİME_AVI"
                        ? "bg-indigo-500/5 border-indigo-500 shadow-lg shadow-indigo-500/5"
                        : "bg-[#0d1020] border-gray-800 hover:border-gray-700"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-2">
                      <h4 className="font-bold text-sm text-gray-200">2. Karışık Harfle Kelime Avı</h4>
                      {room.gameMode === "KELİME_AVI" && (
                        <span className="bg-indigo-500 text-white font-bold text-[9px] px-2 rounded uppercase tracking-wider">AKTİF</span>
                      )}
                    </div>
                    <p className="text-xs text-gray-400 leading-normal mb-1">
                      Her tur sunulan karışık harf havuzundan geçerli en fazla ve en uzun Türkçe kelimeleri üreterek gönderin!
                    </p>
                    <span className="text-[10px] text-indigo-300 font-bold uppercase tracking-wider block mt-2">
                      9 Tur • Süreli Kelime Savaşı • Hız + Uzunluk Bonusu
                    </span>
                  </div>
                </div>
              </div>

              {/* Lobby Players list */}
              <div className="space-y-2.5 pt-2">
                <div className="flex items-center justify-between text-xs font-bold uppercase tracking-wider text-gray-400 px-1">
                  <span>Yarışma Kuyruğundaki Oyuncular ({room.players.length})</span>
                  <span>Bağlantı</span>
                </div>

                <div className="divide-y divide-gray-800 border border-gray-800 rounded-xl overflow-hidden bg-[#070912]">
                  {room.players.map((p) => (
                    <div key={p.id} className="flex items-center justify-between p-3.5 px-4 text-sm hover:bg-gray-800/10 transition-colors">
                      <div className="flex items-center gap-2">
                        {p.isHost ? (
                          <Crown className="w-4 h-4 text-amber-400 animate-pulse" />
                        ) : (
                          <div className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                        )}
                        <span className="font-bold text-gray-200">
                          {p.name} {p.id === playerId && <span className="text-xs text-amber-500 italic font-mono">(Siz)</span>}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        {p.isActive ? (
                          <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider flex items-center gap-1.5">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-ping" />
                            HAZIR
                          </span>
                        ) : (
                          <span className="bg-rose-500/10 text-rose-400 text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                            ÇEVRİMDIŞI
                          </span>
                        )}

                        {isHost && p.id !== playerId && (
                          <button
                            onClick={() => handleKickPlayer(p.id)}
                            className="p-1 rounded text-gray-500 hover:text-rose-500 hover:bg-rose-950/20 transition-all cursor-pointer ml-1"
                            title="Yarışmacıyı At"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Start block */}
              <div className="pt-2">
                {isHost ? (
                  <button
                    onClick={handleStartGame}
                    disabled={room.players.length === 0}
                    className="w-full bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-400 hover:to-emerald-500 disabled:opacity-50 text-slate-950 font-extrabold p-3.5 rounded-xl transition-all shadow-lg hover:shadow-emerald-500/10 flex items-center justify-center gap-2 text-sm cursor-pointer"
                  >
                    <Play className="w-4 h-4 fill-slate-950" />
                    SEÇİLİ MODLA YARIŞMAYI BAŞLAT
                  </button>
                ) : (
                  <div className="bg-[#0e1222] border border-gray-800 p-3.5 rounded-xl text-center text-xs text-gray-450 font-semibold animate-pulse">
                    Oda kurucusunun mod seçimi yapıp yarışmayı başlatması bekleniyor... (Seçili Mod: {room.gameMode === "KLASİK" ? "Klasik Tahmin" : "Kelime Avı"})
                  </div>
                )}
              </div>
            </motion.div>
          )}

          {/* SCREEN 3: Active Gameplay View for BOTH MODES */}
          {room && (room.status === "PLAYING" || room.status === "ROUND_END") && (
            <motion.div
              key="playing-screen"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
            >
              {/* LEFT Column: Active Board Panel */}
              <div className="lg:col-span-8 flex flex-col space-y-4">
                
                {/* Score & Timer metadata bar */}
                <div className="flex items-center justify-between gap-4 bg-[#0b0e1b] border border-gray-850 p-4 rounded-xl shadow-lg relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full filter blur-xl pointer-events-none" />
                  
                  <div className="flex items-center gap-3">
                    {/* Mode Specific visual Badge */}
                    <div className="bg-gradient-to-br from-amber-500/10 to-amber-400/5 border border-amber-500/20 p-2.5 px-3.5 rounded-lg flex flex-col justify-center items-center shrink-0">
                      <span className="text-[9px] uppercase tracking-wider text-gray-400 font-extrabold">Aktif Oyun</span>
                      <span className="text-xs sm:text-sm font-black text-amber-400 uppercase">
                        {room.gameMode === "KLASİK" ? "Klasik" : "Kelime Avı"}
                      </span>
                    </div>

                    <div>
                      <span className="text-[10px] text-gray-400 font-extrabold uppercase tracking-wider">İlerleme Aşaması</span>
                      <p className="text-xs sm:text-sm font-semibold text-gray-250 mt-0.5">
                        Tur: <span className="text-amber-400 font-bold">{room.activeWordIndex + 1}</span> / {room.totalWords}
                      </p>
                    </div>

                    <div className="hidden sm:block border-l border-gray-800 pl-4">
                      <span className="text-[10px] text-gray-450 font-extrabold uppercase tracking-wider">Mevcut Zorluk</span>
                      <p className="mt-0.5">
                        {room.difficulty === "KOLAY" && (
                          <span className="bg-emerald-500/10 text-emerald-400 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-emerald-500/20">KOLAY (Başlangıç)</span>
                        )}
                        {room.difficulty === "ORTA" && (
                          <span className="bg-amber-500/10 text-amber-400 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-amber-500/20">ORTA (Yarışmacı)</span>
                        )}
                        {room.difficulty === "ZOR" && (
                          <span className="bg-rose-500/10 text-rose-400 text-[10px] font-extrabold px-2 py-0.5 rounded-full border border-rose-500/20">ZOR (Usta Lig)</span>
                        )}
                      </p>
                    </div>
                  </div>

                  {/* Circular visual timer */}
                  <div className="flex items-center gap-3">
                    <div className="text-right">
                      <span className="block text-[9px] text-gray-400 font-extrabold uppercase tracking-wider leading-none mb-1">Zaman Sınırı</span>
                      <span className={`text-xl font-black ${
                        room.timer <= 10 ? "text-rose-500 animate-pulse" : "text-emerald-400"
                      }`}>
                        {room.timer} <span className="text-xs font-medium">sn</span>
                      </span>
                    </div>
                    
                    <div
                      className="w-10 h-10 rounded-full border-2 flex items-center justify-center font-bold text-sm bg-slate-900 relative shadow-inner"
                      style={{
                        borderColor: room.timer <= 10 ? "#f43f5e" : room.timer <= 20 ? "#fbbf24" : "#10b981"
                      }}
                    >
                      {room.timer}
                    </div>
                  </div>
                </div>

                {/* BOARD TYPE 1: CLASSIC MODE GAMEPLAY */}
                {room.gameMode === "KLASİK" && room.activeWord && (
                  <div className="bg-[#0b0e1b] border border-gray-850 rounded-2xl p-5 sm:p-8 flex flex-col shadow-lg space-y-6 relative overflow-hidden">
                    <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-amber-500 to-transparent" />

                    {room.status === "ROUND_END" && (
                      <div className="bg-emerald-500/10 border border-emerald-500/25 p-2 py-2.5 rounded-xl text-center text-xs text-emerald-400 font-bold tracking-wider animate-pulse">
                        TUR TAMAMLANDI! SIRADAKİ SORU HAZIRLANIYOR...
                      </div>
                    )}

                    <div className="text-center space-y-2">
                      <span className="text-[10px] text-amber-500 font-black uppercase tracking-widest">AÇIKLAMA / TANIM</span>
                      <h2 className="text-lg sm:text-2xl font-bold text-gray-100 max-w-xl mx-auto leading-relaxed">
                        {room.activeWord.question}
                      </h2>
                    </div>

                    {/* Word characters reveal layout */}
                    <div className="flex flex-wrap items-center justify-center gap-1.5 sm:gap-2 pt-2">
                      {Array.from(room.activeWord.revealedWord).map((char, idx) => {
                        const isLetterRevealed = char !== "_";
                        return (
                          <div
                            key={idx}
                            className={`w-9 h-12 sm:w-12 sm:h-16 flex items-center justify-center border font-black text-lg sm:text-2xl rounded-xl transition-all shadow-md select-none transform ${
                              isLetterRevealed
                                ? "bg-amber-400 border-amber-500 text-slate-950 scale-100 font-black animate-scale-up"
                                : "bg-[#11162a] border-gray-800 text-transparent"
                            }`}
                          >
                            {char}
                          </div>
                        );
                      })}
                    </div>

                    {/* Submission controller */}
                    <div className="pt-6 border-t border-gray-800 space-y-4">
                      {/* Potential Pts badge */}
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-gray-400 font-semibold">Bu tur en fazla kazanılacak puan:</span>
                        <span className="bg-amber-400/10 border border-amber-400/20 text-amber-400 font-black px-2.5 py-1 rounded">
                          +{room.activeWord.potentialPoints} Puan
                        </span>
                      </div>

                      <form onSubmit={handleGuessSubmit} className="space-y-3">
                        <div className="flex flex-col sm:flex-row gap-3">
                          <input
                            ref={inputRef}
                            disabled={room.status === "ROUND_END"}
                            type="text"
                            maxLength={room.activeWord.wordLength}
                            placeholder={room.status === "ROUND_END" ? "Bekleniyor..." : "Türkçe Tahmininizi Yazın ve Enter'a basın..."}
                            value={guessInput}
                            onChange={(e) => setGuessInput(e.target.value)}
                            className="flex-1 bg-[#11162b] border border-gray-800 focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all rounded-xl p-3 px-4 text-white text-base font-bold outline-none uppercase placeholder-gray-600 tracking-wide"
                          />
                          <button
                            type="submit"
                            disabled={room.status === "ROUND_END" || !guessInput.trim()}
                            className="bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold px-6 py-3.5 rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer shrink-0 uppercase tracking-wider"
                          >
                            <Send className="w-4 h-4 fill-slate-950" />
                            Cevapla (Enter)
                          </button>
                        </div>
                      </form>

                      <div className="flex flex-col sm:flex-row justify-between items-center gap-3 pt-1">
                        <span className="text-xs text-gray-500 text-center sm:text-left leading-normal">
                          * Harf al tuşu harf açar fakat kelime başı puanınızı **10 puan düşürür**. Son harf alınamaz.
                        </span>
                        
                        <button
                          onClick={handleRequestLetter}
                          disabled={
                            room.status === "ROUND_END" ||
                            room.activeWord.revealedLetters.filter((v) => !v).length <= 1
                          }
                          className="bg-[#12182b] hover:bg-[#1a213e] disabled:opacity-30 border border-gray-800 text-gray-300 hover:text-white transition-all text-xs font-bold p-2.5 px-5 rounded-xl shrink-0 cursor-pointer"
                        >
                          HARF AL (-10 Puan)
                        </button>
                      </div>
                    </div>
                  </div>
                )}

                {/* BOARD TYPE 2: WORD HUNT (KELİME AVI) MODE GAMEPLAY */}
                {room.gameMode === "KELİME_AVI" && room.wordHunt && (
                  <div className="bg-[#0b0e1b] border border-gray-850 rounded-2xl p-5 sm:p-7 flex flex-col shadow-lg space-y-5 relative overflow-hidden">
                    <div className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-indigo-500 to-transparent" />

                    {room.status === "ROUND_END" && (
                      <div className="bg-indigo-500/10 border border-indigo-500/20 p-2.5 rounded-xl text-center text-xs text-indigo-400 font-bold tracking-wider animate-pulse">
                        SÜRE BİTTİ! KELİMELER HESAPLANIYOR. SIRADAKİ HARFLERE GEÇİLİYOR...
                      </div>
                    )}

                    <div className="text-center space-y-1">
                      <span className="text-[10px] text-indigo-400 font-black uppercase tracking-widest">KARIŞIK HARFLER</span>
                      <h3 className="text-xs text-gray-400">
                        Harflere tıklayarak veya klavyeniz ile en az <span className="text-indigo-400 font-bold">{room.wordHunt.minWordLength}</span> harfli Türkçe kelimeler oluşturun!
                      </h3>
                    </div>

                    {/* Word Hunt scrambled letters box */}
                    <div className="flex flex-col items-center space-y-3 pt-2 pb-1">
                      <div className="flex flex-wrap items-center justify-center gap-2">
                        {localLetters.map((char, idx) => (
                          <button
                            key={idx}
                            disabled={room.status === "ROUND_END"}
                            onClick={() => handleAppendLetterChar(char)}
                            className="w-11 h-11 sm:w-13 sm:h-13 bg-gradient-to-b from-[#161c38] to-[#12162c] hover:from-amber-400 hover:to-amber-500 border border-gray-800 hover:border-amber-400 text-gray-200 hover:text-slate-950 font-black text-xl rounded-xl transition-all shadow-md transform hover:-translate-y-1 active:translate-y-0 select-none flex items-center justify-center cursor-pointer"
                          >
                            {char}
                          </button>
                        ))}
                      </div>

                      <div className="flex justify-center">
                        <button
                          type="button"
                          disabled={room.status === "ROUND_END"}
                          onClick={handleLocalShuffle}
                          className="flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-bold tracking-wider transition-colors uppercase bg-[#181d3d] hover:bg-[#1f2652] disabled:opacity-50 disabled:pointer-events-none rounded-xl px-4 py-2 cursor-pointer shadow-md border border-slate-800"
                        >
                          <RotateCcw className="w-4 h-4 text-indigo-400" />
                          HARFLERİ KARIŞTIR
                        </button>
                      </div>
                    </div>

                    {/* Interactive Input form */}
                    <div className="pt-4 border-t border-gray-800">
                      <form onSubmit={handleGuessSubmit} className="space-y-3">
                        <div className="flex flex-col sm:flex-row gap-3">
                          <div className="flex-1 relative">
                            <input
                              ref={inputRef}
                              disabled={room.status === "ROUND_END"}
                              type="text"
                              placeholder={room.status === "ROUND_END" ? "Süre bitti..." : "Kelimenizi buraya yazın..."}
                              value={guessInput}
                              onChange={(e) => setGuessInput(e.target.value)}
                              className="w-full bg-[#11162b] border border-gray-800 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 transition-all rounded-xl p-3 px-4 pr-10 text-white text-base font-bold outline-none uppercase placeholder-gray-600 tracking-wider"
                            />
                            {guessInput.length > 0 && (
                              <button
                                type="button"
                                onClick={() => setGuessInput("")}
                                className="absolute right-3 top-3.5 text-gray-400 hover:text-white"
                              >
                                <X className="w-5 h-5" />
                              </button>
                            )}
                          </div>
                          
                          <button
                            type="submit"
                            disabled={room.status === "ROUND_END" || !guessInput.trim()}
                            className="bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 text-white font-bold px-6 py-3.5 rounded-xl text-sm transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer shrink-0 uppercase tracking-wider"
                          >
                            <Send className="w-4 h-4 fill-white" />
                            Gönder
                          </button>
                        </div>
                      </form>

                      {/* Display self-round submissions progress helper */}
                      <div className="mt-4 bg-[#080a13] border border-gray-850 p-4 rounded-xl">
                        <span className="block text-[10px] text-indigo-400 font-extrabold uppercase tracking-wider mb-2">
                          Mevcut Tur Doğru Bulduğunuz Kelimeler ({selfWordHuntGuesses.length}):
                        </span>

                        {selfWordHuntGuesses.length === 0 ? (
                          <p className="text-xs text-gray-550 italic text-center py-2">
                            Henüz bu tur bir kelime bulamadınız. Harfleri kullanarak kelime yazıp gönderin!
                          </p>
                        ) : (
                          <div className="flex flex-wrap gap-2">
                            {selfWordHuntGuesses.map((g, gi) => (
                              <div
                                key={gi}
                                className="bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-lg text-xs font-bold text-indigo-300 flex items-center gap-1.5 text-ellipsis overflow-hidden"
                              >
                                <Sparkles className="w-3 h-3 text-indigo-400" />
                                <span>{g.word}</span>
                                <span className="text-[10px] bg-indigo-500/20 px-1.5 rounded text-white inline-block">+{g.points} Puan</span>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>

                      {/* Info and negative deduction message */}
                      <div className="mt-3 flex items-start gap-2 text-[11px] text-gray-500">
                        <AlertCircle className="w-4 h-4 text-indigo-400/80 shrink-0 mt-0.5" />
                        <p className="leading-relaxed">
                          Yalnızca geçerli kelimeler puan kazandırır. İlk kelimeyi bulan <span className="text-amber-400 font-semibold">+5 Hız Bonusu</span> alır! Tur sonunda en uzun kelimeyi bulana <span className="text-emerald-450 font-semibold">+15 Büyük Kelime Bonusu</span> verilir. Hiç kelime bulamazsanız tur sonu <span className="text-rose-500 font-semibold">-3 Puan</span> eksilir!
                        </p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Live Room Logs panel to fix overlapping problem */}
                <div className="bg-[#070912] border border-gray-850 rounded-xl p-3 py-3.5 flex flex-col space-y-2 h-44 relative overflow-hidden">
                  <span className="absolute top-2 right-3 text-[9px] uppercase font-bold tracking-widest text-amber-500 bg-[#070912] z-10 px-2 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping inline-block" /> CANLI AKIŞ
                  </span>
                  
                  <div className="flex-1 overflow-y-auto space-y-1.5 pr-2">
                    {logs.length === 0 ? (
                      <p className="text-xs text-gray-600 italic text-center pt-8 font-mono">Live stüdyo akışı boş.</p>
                    ) : (
                      logs.map((log) => (
                        <div key={log.id} className="text-xs text-gray-300 leading-relaxed font-mono flex items-start gap-1 select-none">
                          <span className="text-amber-500 shrink-0 select-none">[{new Date(log.timestamp).toLocaleTimeString("tr-TR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}]</span>
                          <span className={`${
                            log.type === "correct" ? "text-emerald-400 font-bold" : ""
                          }`}>
                            {log.text}
                          </span>
                        </div>
                      ))
                    )}
                    <div ref={chatBottomRef} />
                  </div>
                </div>

              </div>

              {/* RIGHT Column: Scoreboard Panel */}
              <div className="lg:col-span-4 flex flex-col space-y-4">
                
                {/* Lobby info and sharing link */}
                <div className="bg-[#0b0e1b] border border-gray-850 p-4 rounded-xl flex items-center justify-between">
                  <div>
                    <span className="block text-[9px] uppercase font-bold tracking-wider text-gray-550">YARIŞMA KODU</span>
                    <span className="text-lg font-black text-amber-400 tracking-widest uppercase">{room.roomId}</span>
                  </div>
                  <button
                    onClick={copyRoomInviteLink}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-lg bg-gray-800 hover:bg-gray-700 transition-all text-gray-200 text-xs font-semibold cursor-pointer border border-gray-750"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    Kod Paylaş
                  </button>
                </div>

                {/* Scoreboard block with dynamic ordering */}
                <div className="bg-[#0b0e1b] border border-gray-850 rounded-2xl p-4 flex flex-col space-y-3">
                  <div className="flex items-center gap-2 border-b border-gray-800 pb-2">
                    <Trophy className="w-4 h-4 text-amber-400 animate-bounce" />
                    <h3 className="font-bold text-sm text-gray-200 uppercase tracking-wider">
                      PUAN TABLOSU
                    </h3>
                  </div>

                  <div className="space-y-1.5">
                    {[...room.players]
                      .sort((a, b) => b.score - a.score)
                      .map((p, idx) => {
                        const isSelf = p.id === playerId;
                        return (
                          <div
                            key={p.id}
                            className={`flex items-center justify-between p-2.5 px-3 rounded-xl transition-all ${
                              isSelf
                                ? "bg-amber-400/10 border border-amber-400/25"
                                : "bg-[#0f1325]/10 border border-transparent"
                            }`}
                          >
                            <div className="flex items-center gap-2">
                              {idx === 0 ? (
                                <Crown className="w-4 h-4 text-amber-400" />
                              ) : (
                                <span className="font-mono text-xs w-4 text-gray-500 font-bold">#{idx + 1}</span>
                              )}
                              <span className={`font-semibold text-xs ${isSelf ? "text-amber-400" : "text-gray-300"}`}>
                                {p.name} {p.id === playerId && "(Siz)"}
                              </span>
                            </div>

                            <div className="flex items-center gap-2">
                              <span className="text-sm font-black text-gray-200 font-mono">{p.score} <span className="text-[10px] font-normal text-gray-400">Puan</span></span>
                              <div className={`w-2 h-2 rounded-full ${p.isActive ? "bg-emerald-500" : "bg-rose-500 animate-pulse"}`} title={p.isActive ? "Aktif" : "Çevrimdışı (Bağlantı koptu)"} />
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>

                {/* Word Hunt Round live submissions log */}
                {room.gameMode === "KELİME_AVI" && (
                  <div className="bg-[#0b0e1b] border border-gray-850 rounded-2xl p-4 flex flex-col space-y-3">
                    <div className="flex items-center gap-2 border-b border-gray-800 pb-2">
                      <Bookmark className="w-4 h-4 text-indigo-400" />
                      <h3 className="font-bold text-sm text-gray-200 uppercase tracking-wider">
                        TUR AKIŞ RAPORU ({room.wordHuntRoundGuesses.length})
                      </h3>
                    </div>

                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      {room.wordHuntRoundGuesses.length === 0 ? (
                        <p className="text-xs text-gray-550 italic text-center py-4">Henüz kimse kelime bulamadı.</p>
                      ) : (
                        [...room.wordHuntRoundGuesses]
                          .sort((a, b) => b.timeTaken - a.timeTaken)
                          .map((g, gi) => (
                            <div key={gi} className="p-2 bg-[#080b15] border border-gray-850 rounded-lg text-xs flex justify-between items-center gap-2">
                              <span className="text-gray-300 font-medium truncate max-w-[110px]" title={g.name}>
                                {g.name}
                              </span>
                              <div className="flex items-center gap-1.5 font-bold shrink-0">
                                <span className="text-amber-400 font-mono text-ellipsis overflow-hidden shrink-0">{g.word}</span>
                                <span className="text-emerald-450 font-mono bg-emerald-500/10 px-1.5 rounded inline-block text-[10px]">+{g.points}</span>
                              </div>
                            </div>
                          ))
                      )}
                    </div>
                  </div>
                )}

              </div>

            </motion.div>
          )}

          {/* SCREEN 4: Game Over Finished Leaderboard Podium */}
          {room && room.status === "FINISHED" && (
            <motion.div
              key="finished"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.98 }}
              className="max-w-xl w-full mx-auto bg-[#0b0e1b] border border-gray-800 rounded-2xl p-6 sm:p-8 shadow-2xl space-y-8 text-center relative overflow-hidden"
            >
              {/* Golden shimmer decorations */}
              <div className="absolute top-0 inset-x-0 h-[3px] bg-gradient-to-r from-amber-500 via-amber-300 to-amber-500" />
              <div className="absolute -top-12 left-1/2 -translate-x-1/2 w-48 h-48 bg-amber-500/10 rounded-full filter blur-3xl pointer-events-none" />

              <div className="space-y-2">
                <div className="inline-flex justify-center items-center bg-amber-400/10 p-3 rounded-full border border-amber-400/25 text-amber-400 animate-bounce">
                  <Trophy className="w-8 h-8" />
                </div>
                <h3 className="text-2.5xl sm:text-3.5xl font-black text-amber-400 tracking-tight leading-none uppercase">
                  Yarışma Bitti!
                </h3>
                <p className="text-xs text-gray-400 uppercase tracking-widest font-bold">LİDERLİK KÜRSÜSÜ</p>
              </div>

              {/* Podium Visual rendering */}
              <div className="grid grid-cols-3 gap-3 pt-6 items-end max-w-sm mx-auto">
                {/* 2nd place */}
                <div className="flex flex-col items-center">
                  <div className="text-[10px] text-gray-400 font-bold truncate max-w-[80px]" title={room.players.sort((a,b)=>b.score-a.score)[1]?.name}>
                    {room.players.sort((a,b)=>b.score-a.score)[1]?.name || "-"}
                  </div>
                  <div className="h-16 w-16 bg-[#161c33] border border-gray-850 rounded-t-xl flex flex-col justify-center items-center mt-2 shadow-inner">
                    <span className="text-sm font-bold text-gray-300">2</span>
                    <span className="text-[10px] font-mono font-bold text-gray-400">{room.players.sort((a,b)=>b.score-a.score)[1]?.score ?? 0} p</span>
                  </div>
                </div>

                {/* 1st place */}
                <div className="flex flex-col items-center">
                  <Crown className="w-5 h-5 text-amber-400 animate-spin" />
                  <div className="text-xs text-amber-400 font-black truncate max-w-[95px] mt-1" title={room.players.sort((a,b)=>b.score-a.score)[0]?.name}>
                    {room.players.sort((a,b)=>b.score-a.score)[0]?.name || "-"}
                  </div>
                  <div className="h-24 w-20 bg-amber-500 border border-amber-400 rounded-t-xl flex flex-col justify-center items-center mt-2 shadow-inner">
                    <span className="text-xl font-extrabold text-slate-950">1</span>
                    <span className="text-xs font-mono font-semibold text-slate-950">{room.players.sort((a,b)=>b.score-a.score)[0]?.score ?? 0} p</span>
                  </div>
                </div>

                {/* 3rd place */}
                <div className="flex flex-col items-center">
                  <div className="text-[10px] text-gray-400 font-bold truncate max-w-[80px]" title={room.players.sort((a,b)=>b.score-a.score)[2]?.name}>
                    {room.players.sort((a,b)=>b.score-a.score)[2]?.name || "-"}
                  </div>
                  <div className="h-12 w-16 bg-[#161c33]/70 border border-gray-850 rounded-t-xl flex flex-col justify-center items-center mt-2 shadow-inner">
                    <span className="text-sm font-bold text-gray-400">3</span>
                    <span className="text-[10px] font-mono font-bold text-gray-400">{room.players.sort((a,b)=>b.score-a.score)[2]?.score ?? 0} p</span>
                  </div>
                </div>
              </div>

              {/* Scoreboard List */}
              <div className="pt-2">
                <div className="border border-gray-800 rounded-xl divide-y divide-gray-850 bg-[#070912] overflow-hidden text-left text-sm">
                  {room.players
                    .sort((a, b) => b.score - a.score)
                    .map((p, idx) => (
                      <div key={p.id} className="flex items-center justify-between p-3 px-4">
                        <div className="flex items-center gap-2">
                          <span className="w-5 font-mono text-gray-500 text-xs font-bold">#{idx + 1}</span>
                          <span className="font-bold text-gray-200">{p.name} {p.id === playerId && <span className="text-amber-500 font-mono text-xs">(Siz)</span>}</span>
                        </div>
                        <span className="font-mono font-bold text-amber-400">{p.score} Puan</span>
                      </div>
                    ))}
                </div>
              </div>

              {/* Controls */}
              <div className="pt-4 flex flex-col sm:flex-row gap-4">
                {isHost ? (
                  <button
                    onClick={handleStartGame}
                    className="flex-1 cursor-pointer bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 font-black p-3.5 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 text-sm uppercase tracking-wider"
                  >
                    <RotateCcw className="w-4 h-4" />
                    YENİDEN BAŞLAT SAVAŞI
                  </button>
                ) : (
                  <div className="flex-1 bg-[#0d1020] border border-gray-850 p-3 py-3.5 rounded-xl text-xs text-gray-450 font-bold text-center animate-pulse">
                    Yöneticinin oyunu yeniden başlatması bekleniyor...
                  </div>
                )}
                
                <button
                  onClick={handleLeaveRoom}
                  className="bg-[#111425] hover:bg-[#1a213c] text-white border border-gray-800 hover:border-gray-700 font-bold px-6 py-3 rounded-xl text-xs cursor-pointer tracking-wider uppercase"
                >
                  Lobiden Ayrıl
                </button>
              </div>

            </motion.div>
          )}

        </AnimatePresence>

      </main>

      {/* Styled Footer */}
      <footer className="border-t border-gray-900 bg-[#060811] py-4 px-4 text-center text-xs text-gray-500 tracking-wide">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-2.5">
          <p>© 2026 Kelime Oyunu Stüdyosu. Tüm Hakları Saklıdır.</p>
          <div className="flex items-center gap-4 text-gray-400">
            <span>Server Ingress Port: 3000</span>
            <span>•</span>
            <span>Sürüm 2.5 (Çift Oyun Modu)</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
