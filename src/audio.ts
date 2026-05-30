/**
 * Kelime Oyunu - Audio Manager
 * 
 * Bu sınıf hem tarayıcılar için Web Audio API ile sıfırdan dijital ses üretir (böylece MP3 olmasa bile çalışır),
 * hem de isterseniz kendi kaydedilmiş .mp3 ses dosyalarınızı kolayca ekleyebilmeniz için yolları barındırır.
 * 
 * MP3 dosyalarınızı değiştirmek için oyunun genel klasöründeki/public dizinine:
 * - /sounds/correct.mp3
 * - /sounds/wrong.mp3
 * - /sounds/letter.mp3
 * - /sounds/tick.mp3
 * - /sounds/gameover.mp3
 * - /sounds/start.mp3
 * - /sounds/bgm.mp3
 * dosyalarını yükleyip aşağıdaki CONSTANT yollarını güncelleyebilirsiniz.
 */

// MP3 Dosya Yolları (Kullanıcı bu yolları değiştirip kendi mp3 dosyalarını yükleyebilir)
export const MP3_PATHS = {
  CORRECT: "/sounds/correct.mp3",
  WRONG: "/sounds/wrong.mp3",
  LETTER: "/sounds/letter.mp3",
  TICK: "/sounds/tick.mp3",
  GAMEOVER: "/sounds/gameover.mp3",
  START: "/sounds/start.mp3",
  BGM: "/sounds/bgm.mp3",
};

class AudioEngine {
  private ctx: AudioContext | null = null;
  private isBgmPlaying: boolean = false;
  private bgmIntervalId: any = null;
  private bgmAudioNode: HTMLAudioElement | null = null;

  // Ses ayarları - LocalStorage'da saklanır
  public sfxMuted: boolean = false;
  public bgmMuted: boolean = false;
  public sfxVolume: number = 0.5;
  public bgmVolume: number = 0.3;

  constructor() {
    if (typeof window !== "undefined") {
      this.sfxMuted = localStorage.getItem("sfxMuted") === "true";
      this.bgmMuted = localStorage.getItem("bgmMuted") === "true";
      this.sfxVolume = parseFloat(localStorage.getItem("sfxVolume") || "0.5");
      this.bgmVolume = parseFloat(localStorage.getItem("bgmVolume") || "0.3");
    }
  }

  // Web Audio Context'ini başlatır
  private getContext(): AudioContext {
    if (!this.ctx) {
      this.ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
    }
    if (this.ctx.state === "suspended") {
      this.ctx.resume();
    }
    return this.ctx;
  }

  // Belirli bir frekans, tip ve süreyle dijital ses (bip/melodi) üretir
  private synthBeep(freq: number, type: OscillatorType, duration: number, delay: number = 0) {
    if (this.sfxMuted) return;
    try {
      const context = this.getContext();
      setTimeout(() => {
        if (this.sfxMuted) return;
        const osc = context.createOscillator();
        const gain = context.createGain();

        osc.connect(gain);
        gain.connect(context.destination);

        osc.type = type;
        osc.frequency.setValueAtTime(freq, context.currentTime);

        // Hacim ayarı ses sönümlendirme (fade-out)
        gain.gain.setValueAtTime(this.sfxVolume, context.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + duration);

        osc.start(context.currentTime);
        osc.stop(context.currentTime + duration);
      }, delay * 1000);
    } catch (e) {
      console.warn("AudioContext sentezleme hatası:", e);
    }
  }

  // Native MP3 ses dosyasını çalmayı dener
  private playMP3(path: string, volume: number): HTMLAudioElement | null {
    if (typeof window === "undefined") return null;
    try {
      const audio = new Audio(path);
      audio.volume = volume;
      audio.play().catch(() => {
        // MP3 dosyası bulunamazsa veya tarayıcı izin vermezse sessizce yoksay
      });
      return audio;
    } catch (e) {
      return null;
    }
  }

  // MUTE / UNMUTE Ayarları
  public setSfxMuted(muted: boolean) {
    this.sfxMuted = muted;
    localStorage.setItem("sfxMuted", String(muted));
  }

  public setBgmMuted(muted: boolean) {
    this.bgmMuted = muted;
    localStorage.setItem("bgmMuted", String(muted));
    if (muted) {
      this.stopBGM();
    } else {
      this.startBGM();
    }
  }

  public setSfxVolume(vol: number) {
    this.sfxVolume = vol;
    localStorage.setItem("sfxVolume", String(vol));
  }

  public setBgmVolume(vol: number) {
    this.bgmVolume = vol;
    localStorage.setItem("bgmVolume", String(vol));
    if (this.bgmAudioNode) {
      this.bgmAudioNode.volume = vol;
    }
  }

  // DOĞRU CEVAP SESİ
  public playCorrect() {
    // 1. MP3 Dosyasını çalmayı dener
    this.playMP3(MP3_PATHS.CORRECT, this.sfxVolume);

    // 2. Yedek Dijital Sentezleyici Melodisi (Correct Chime)
    this.synthBeep(523.25, "sine", 0.15, 0.0); // C5
    this.synthBeep(659.25, "sine", 0.15, 0.1); // E5
    this.synthBeep(783.99, "sine", 0.3, 0.2);  // G5
  }

  // YANLIŞ CEVAP SESİ
  public playWrong() {
    this.playMP3(MP3_PATHS.WRONG, this.sfxVolume);

    // Yedek Dijital Sentezleyici Melodisi (Wrong Buzzer)
    this.synthBeep(180, "sawtooth", 0.3, 0.0);
    this.synthBeep(150, "sawtooth", 0.4, 0.15);
  }

  // HARF ALMA SESİ
  public playLetter() {
    this.playMP3(MP3_PATHS.LETTER, this.sfxVolume);

    // Yedek Dijital Sentezleyici Pop Sesi
    this.synthBeep(880, "triangle", 0.1, 0.0);
  }

  // ZAMAN SAYACI TIKLAMA SESİ
  public playTick() {
    this.playMP3(MP3_PATHS.TICK, this.sfxVolume * 0.5);

    // Yedek Yumuşak Tıklama
    this.synthBeep(1200, "sine", 0.03, 0.0);
  }

  // OYUN BAŞLAMA SESİ
  public playStart() {
    this.playMP3(MP3_PATHS.START, this.sfxVolume);

    // Sentezleyici Giriş Fanfarı
    this.synthBeep(261.63, "triangle", 0.2, 0.0); // C4
    this.synthBeep(329.63, "triangle", 0.2, 0.1); // E4
    this.synthBeep(392.00, "triangle", 0.2, 0.2); // G4
    this.synthBeep(523.25, "triangle", 0.5, 0.3); // C5
  }

  // OYUN BİTİŞ SESİ LİDERLİK TABLOSU
  public playGameOver() {
    this.playMP3(MP3_PATHS.GAMEOVER, this.sfxVolume);

    // Sentezleyici Oyun Bitiş Müziği
    this.synthBeep(392.00, "sine", 0.25, 0.0); // G4
    this.synthBeep(440.00, "sine", 0.25, 0.25); // A4
    this.synthBeep(493.88, "sine", 0.25, 0.5); // B4
    this.synthBeep(523.25, "sine", 0.6, 0.75); // C5
  }

  // ARKA PLAN MÜZİĞİ BAŞLAT (BGM)
  public startBGM() {
    if (this.bgmMuted || this.isBgmPlaying) return;
    this.isBgmPlaying = true;

    // 1. MP3 Dosyasını çalmayı dene (Loop özellikli)
    try {
      this.bgmAudioNode = new Audio(MP3_PATHS.BGM);
      this.bgmAudioNode.loop = true;
      this.bgmAudioNode.volume = this.bgmVolume;
      this.bgmAudioNode.play().then(() => {
        // MP3 Başarıyla çalıştı, Sentezleyiciye gerek yok.
        return;
      }).catch(() => {
        // MP3 Sesi yüklenemediyse sentezleyici ile arka planda tatlı ambient ses çalalım
        this.startSynthBGM();
      });
    } catch (e) {
      this.startSynthBGM();
    }
  }

  // Sentezleyici bazlı döngüsel Arka Plan Akorları (MP3 yoksa ortamı doldurmak için)
  private startSynthBGM() {
    const playChordGroup = () => {
      if (!this.isBgmPlaying || this.bgmMuted) return;
      try {
        const root = 130.81; // C3
        // C Major chord (C3 + E3 + G3) soft triangle waves
        this.synthBeep(root, "triangle", 4.0, 0);
        this.synthBeep(root * 1.25, "triangle", 4.0, 0);
        this.synthBeep(root * 1.5, "triangle", 4.0, 0);
        
        // 4 saniye sonra F Major (F3 + A3 + C4)
        setTimeout(() => {
          if (!this.isBgmPlaying || this.bgmMuted) return;
          const fRoot = 174.61; // F3
          this.synthBeep(fRoot, "triangle", 4.0, 0);
          this.synthBeep(fRoot * 1.25, "triangle", 4.0, 0);
          this.synthBeep(fRoot * 1.5, "triangle", 4.0, 0);
        }, 4000);
      } catch (err) {}
    };

    playChordGroup();
    this.bgmIntervalId = setInterval(playChordGroup, 8000);
  }

  // ARKA PLAN MÜZİĞİNİ DURDUR
  public stopBGM() {
    this.isBgmPlaying = false;
    if (this.bgmIntervalId) {
      clearInterval(this.bgmIntervalId);
      this.bgmIntervalId = null;
    }
    if (this.bgmAudioNode) {
      this.bgmAudioNode.pause();
      this.bgmAudioNode = null;
    }
  }
}

// Global tekil (Singleton) ses motoru örneği
export const audio = new AudioEngine();
