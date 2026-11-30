// TV_SOUNDS_4VAR_V1 — Web Audio: 4 вариации на событие × 14 семейств тем + welcome.
type SoundFamily =
  | "synthwave" | "katana" | "turbo" | "oriental" | "tank" | "mario" | "arcade"
  | "mk" | "industrial" | "royal" | "stadium" | "playful" | "cosmic" | "warm";

const THEME_FAMILY: Record<string, SoundFamily> = {
  "gta6": "synthwave", "cyber-neon": "synthwave", "neon-night": "synthwave",
  "kill-bill": "katana",
  "jdm": "turbo",
  "japan": "oriental", "prince-of-persia": "oriental", "zohan": "oriental",
  "wot": "tank", "military": "tank",
  "mario": "mario", "lego-classic": "mario",
  "pacman": "arcade", "retro-8bit": "arcade", "minecraft": "arcade",
  "mortal-kombat": "mk",
  "mechanism": "industrial", "circuit": "industrial", "matrix-green": "industrial",
  "royal-gold": "royal", "kuban": "royal", "russia": "royal",
  "football": "stadium", "handoff": "stadium", "pro-league": "stadium",
  "kids-pop": "playful", "kids-cartoon": "playful", "cartoon-modern": "playful",
  "labubu": "playful", "popit": "playful", "fixies": "playful", "kolobok": "playful", "new-year": "playful",
  "cosmic": "cosmic", "avatar": "cosmic", "ocean": "cosmic",
  "classic-wood": "warm", "leather": "warm", "paper": "warm",
  "modern-dark": "warm", "minimal-light": "warm",
};

class TVSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private enabled = true;
  private _volume = 0.55;
  private unlocked = false;
  private _theme = "modern-dark";
  private _quality: 1 | 2 | 3 | 4 = 3;
  private lastVarByKey: Record<string, number> = {};

  init() {
    if (this.ctx) return this.ctx;
    try {
      const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AC();
    } catch { return null; }
    try {
      if (localStorage.getItem("tv_sound_muted") === "1") this.enabled = false;
      const qSaved = Number(localStorage.getItem("tv_sound_quality"));
      if (qSaved >= 1 && qSaved <= 4) this._quality = qSaved as 1 | 2 | 3 | 4;
    } catch {}
    return this.ctx;
  }

  async unlock() {
    const ctx = this.init();
    if (!ctx) return;
    if (ctx.state === "suspended") { try { await ctx.resume(); } catch {} }
    this.unlocked = ctx.state === "running";
  }

  setTheme(themeId?: string) { if (themeId) this._theme = themeId; }
  get currentTheme() { return this._theme; }
  get isEnabled() { return this.enabled; }
  setEnabled(v: boolean) {
    this.enabled = v;
    try { localStorage.setItem("tv_sound_muted", v ? "0" : "1"); } catch {}
    if (this.ctx && this.masterGain) {
      try {
        this.masterGain.gain.setTargetAtTime(v ? this._volume : 0, this.ctx.currentTime, 0.015);
      } catch {}
    }
  }
  setVolume(v: number) { this._volume = Math.max(0, Math.min(1, v));
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(
        this.enabled ? this._volume : 0, this.ctx.currentTime, 0.015);
    } }
  get quality() { return this._quality; }
  setQuality(q: number) {
    const clamped = Math.max(1, Math.min(4, Math.round(Number(q) || 3))) as 1 | 2 | 3 | 4;
    this._quality = clamped;
    try { localStorage.setItem("tv_sound_quality", String(clamped)); } catch {}
  }

  private ensure(): AudioContext | null {
    if (!this.enabled) return null;
    const ctx = this.init();
    if (!ctx) return null;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
    }
    return ctx;
  }

  private tone(freq: number, dur: number, when: number, type: OscillatorType = "sine", gain = 1) {
    const ctx = this.ensure();
    if (!ctx || freq <= 0) return;
    const f = Math.max(30, freq);
    const q = this._quality;

    // Уровень 1: чистый 8-Bit (жёсткий square без обертонов)
    if (q === 1) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = "square";
      osc.frequency.value = f;
      const d = Math.max(0.04, dur * 0.78);
      g.gain.setValueAtTime(0.0001, when);
      g.gain.linearRampToValueAtTime(Math.max(0.001, this._volume * gain * 0.65), when + 0.005);
      g.gain.setValueAtTime(Math.max(0.001, this._volume * gain * 0.65), when + d * 0.8);
      g.gain.exponentialRampToValueAtTime(0.0001, when + d);
      osc.connect(g); g.connect(this.masterGain || ctx.destination);
      osc.start(when); osc.stop(when + d + 0.03);
      return;
    }

    // Уровень 2: 16-Bit ретро
    if (q === 2) {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = type === "sine" ? "triangle" : type;
      osc.frequency.value = f;
      g.gain.setValueAtTime(0.0001, when);
      g.gain.exponentialRampToValueAtTime(Math.max(0.001, this._volume * gain * 0.85), when + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
      osc.connect(g); g.connect(this.masterGain || ctx.destination);
      osc.start(when); osc.stop(when + dur + 0.04);
      return;
    }

    // Уровень 3: Полифония (основной тон + мягкая гармоника)
    // Уровень 4: Ультра-полифония (детюн-хорус + суб-бас + кристальный верх + мягкое эхо)
    const voices = q === 3
      ? Array.of(
          { mult: 1, detune: 0, wave: type, vol: 0.75, delay: 0 },
          { mult: 2, detune: 3, wave: "sine" as OscillatorType, vol: 0.22, delay: 0.005 }
        )
      : Array.of(
          { mult: 1, detune: -7, wave: type, vol: 0.55, delay: 0 },
          { mult: 1, detune: 7, wave: (type === "sawtooth" ? "triangle" : type) as OscillatorType, vol: 0.5, delay: 0.006 },
          { mult: 0.5, detune: 0, wave: "sine" as OscillatorType, vol: 0.32, delay: 0 },
          { mult: 2, detune: 5, wave: "sine" as OscillatorType, vol: 0.22, delay: 0.012 },
          { mult: 1, detune: 0, wave: "sine" as OscillatorType, vol: 0.18, delay: 0.11 }
        );

    for (const v of voices) {
      const vFreq = f * v.mult;
      if (vFreq < 28 || vFreq > 12000) continue;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = v.wave;
      osc.frequency.value = vFreq;
      osc.detune.value = v.detune;
      const startAt = when + v.delay;
      const vDur = q === 4 ? dur * 1.18 : dur;
      g.gain.setValueAtTime(0.0001, startAt);
      g.gain.exponentialRampToValueAtTime(Math.max(0.001, this._volume * gain * v.vol), startAt + 0.018);
      g.gain.exponentialRampToValueAtTime(0.0001, startAt + vDur);
      osc.connect(g); g.connect(this.masterGain || ctx.destination);
      osc.start(startAt); osc.stop(startAt + vDur + 0.06);
    }
  }

  private slide(from: number, to: number, dur: number, when: number, type: OscillatorType = "sine", gain = 1) {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(Math.max(30, from), when);
    osc.frequency.exponentialRampToValueAtTime(Math.max(30, to), when + dur);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(Math.max(0.001, this._volume * gain), when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g); g.connect(this.masterGain || ctx.destination);
    osc.start(when); osc.stop(when + dur + 0.05);
  }

  private thump(when: number, gain = 0.75) {
    this.slide(175, 50, 0.22, when, "sine", gain);
    this.tone(72, 0.16, when, "sine", gain * 0.5);
  }

  private t(): number | null { const c = this.ensure(); return c ? c.currentTime : null; }

  private nextVariant(themeId: string, eventType: string, hint = 0): number {
    const key = `${themeId}:${eventType}`;
    const prev = this.lastVarByKey[key];
    let v = ((hint % 4) + 4) % 4;
    if (prev === v) v = (v + 1 + Math.floor(Math.random() * 3)) % 4;
    this.lastVarByKey[key] = v;
    return v;
  }

  // ─── WELCOME: мини-мелодия старта игры по семейству темы ───
  gameStart(themeId?: string) { this.welcome(themeId || this._theme); }

  welcome(themeId?: string) {
    // WELCOME_4S_V1: развёрнутые ~4-секундные мелодии для всех тем
    const tid = themeId || this._theme || "modern-dark";
    this._theme = tid;
    const t = this.t();
    if (t === null) return;

    const play4s = (
      notes: number[], step = 0.22, dur = 0.26,
      wave: OscillatorType = "triangle", gain = 0.48, withBass = true
    ) => {
      notes.forEach((f, i) => {
        if (f > 0) {
          const at = t + i * step;
          this.tone(f, dur, at, wave, gain);
          if (withBass && i % 2 === 0) this.tone(f / 2, dur * 1.35, at, "sine", gain * 0.55);
        }
      });
    };

    switch (tid) {
      case "gta6":
        play4s([349, 440, 523, 659, 784, 659, 523, 440, 392, 494, 587, 784, 880, 784, 659, 523, 659, 784],
          0.21, 0.28, "sawtooth", 0.3, true);
        break;
      case "kill-bill":
        this.slide(2700, 440, 0.35, t, "sawtooth", 0.45);
        this.thump(t + 0.25, 0.9);
        play4s([220, 0, 330, 294, 262, 220, 0, 220, 330, 392, 440, 392, 330, 440],
          0.24, 0.32, "sawtooth", 0.35, true);
        this.slide(2900, 520, 0.32, t + 3.45, "sawtooth", 0.45);
        this.thump(t + 3.65, 0.95);
        break;
      case "jdm":
        this.slide(90, 480, 0.55, t, "sawtooth", 0.46);
        this.slide(2400, 1100, 0.22, t + 0.52, "sine", 0.42);
        this.slide(130, 760, 0.65, t + 0.78, "sawtooth", 0.5);
        this.slide(2600, 1200, 0.22, t + 1.4, "sine", 0.42);
        play4s([0, 0, 0, 0, 0, 0, 0, 440, 523, 659, 587, 659, 784, 880, 784, 1046],
          0.22, 0.24, "square", 0.28, true);
        break;
      case "japan":
        this.thump(t, 0.7);
        play4s([294, 330, 349, 440, 466, 587, 466, 440, 349, 330, 294, 440, 587, 659, 587],
          0.25, 0.38, "sine", 0.5, true);
        this.thump(t + 3.4, 0.75);
        break;
      case "wot":
        this.thump(t, 0.95);
        play4s([392, 392, 523, 659, 523, 659, 784, 0, 523, 659, 784, 1046, 784, 1046],
          0.24, 0.26, "square", 0.36, true);
        this.thump(t + 3.35, 1.0);
        this.slide(150, 40, 0.45, t + 3.35, "sawtooth", 0.55);
        break;
      case "prince-of-persia":
        play4s([294, 311, 370, 392, 440, 466, 587, 466, 440, 392, 370, 440, 587, 740, 587],
          0.23, 0.34, "sine", 0.48, true);
        this.slide(1600, 420, 0.65, t + 3.1, "triangle", 0.36);
        break;
      case "mario":
        play4s([659, 659, 0, 659, 0, 523, 659, 784, 0, 392, 0, 523, 392, 330, 440, 494, 466, 440, 392, 659, 784, 880, 698, 784, 659, 523, 587, 494],
          0.14, 0.14, "square", 0.38, false);
        break;
      case "pacman":
        play4s([494, 988, 740, 622, 988, 740, 622, 0, 523, 1046, 784, 659, 1046, 784, 659, 0, 494, 988, 740, 622, 988, 740, 622, 659, 698, 740, 784, 880, 988],
          0.135, 0.14, "triangle", 0.45, false);
        break;
      case "zohan":
        this.thump(t, 0.85);
        play4s([330, 349, 415, 440, 494, 523, 659, 523, 494, 440, 415, 440, 523, 659, 831, 880],
          0.22, 0.26, "sawtooth", 0.34, true);
        this.slide(660, 1320, 0.35, t + 3.45, "sine", 0.42);
        break;
      case "mortal-kombat":
        this.thump(t, 1.0);
        play4s([220, 220, 262, 220, 294, 220, 330, 294, 262, 262, 330, 262, 392, 262, 330, 294, 220, 220, 330, 294, 262, 247, 220],
          0.165, 0.18, "sawtooth", 0.36, true);
        this.thump(t + 3.6, 1.0);
        break;
      case "minecraft":
        play4s([370, 440, 554, 659, 554, 440, 370, 494, 587, 740, 659, 554, 740, 1109],
          0.27, 0.42, "sine", 0.45, true);
        break;
      case "lego-classic":
        play4s([523, 659, 784, 659, 784, 1046, 784, 659, 587, 698, 880, 784, 659, 784, 1046],
          0.24, 0.22, "square", 0.36, true);
        break;
      case "matrix-green":
        this.slide(1480, 220, 0.65, t, "sawtooth", 0.28);
        play4s([659, 494, 392, 330, 494, 659, 784, 659, 494, 392, 330, 247, 330, 494, 659, 988],
          0.23, 0.22, "square", 0.3, true);
        break;
      case "cyber-neon":
        this.slide(160, 1440, 0.5, t, "sawtooth", 0.32);
        play4s([330, 494, 659, 988, 659, 494, 392, 587, 784, 1175, 988, 784, 988, 1318],
          0.25, 0.28, "sawtooth", 0.3, true);
        break;
      case "neon-night":
        play4s([294, 440, 587, 740, 587, 440, 330, 494, 659, 880, 740, 587, 740, 1175],
          0.26, 0.32, "triangle", 0.45, true);
        break;
      case "royal-gold":
        [392, 392, 494, 587, 494, 587, 784, 659, 587, 659, 784, 988, 1175].forEach((f, i) => {
          const at = t + i * 0.28;
          this.tone(f, 0.34, at, "triangle", 0.5);
          this.tone(f * 1.5, 0.36, at, "sine", 0.25);
          if (i % 2 === 0) this.tone(f / 2, 0.42, at, "sine", 0.3);
        });
        break;
      case "kuban":
        play4s([392, 494, 587, 659, 587, 494, 392, 440, 523, 659, 784, 659, 587, 784, 988],
          0.25, 0.32, "triangle", 0.5, true);
        break;
      case "russia":
        play4s([262, 349, 330, 349, 392, 440, 392, 440, 523, 494, 440, 392, 440, 523, 659],
          0.26, 0.36, "triangle", 0.5, true);
        break;
      case "football":
        this.tone(2880, 0.16, t, "sine", 0.34);
        this.tone(2880, 0.28, t + 0.22, "sine", 0.34);
        play4s([0, 0, 523, 659, 784, 659, 784, 1046, 880, 784, 659, 784, 1046, 1318],
          0.26, 0.34, "triangle", 0.5, true);
        break;
      case "handoff":
        play4s([440, 554, 659, 880, 659, 554, 440, 587, 740, 880, 988, 1109],
          0.29, 0.32, "sawtooth", 0.32, true);
        break;
      case "pro-league":
        play4s([330, 440, 659, 587, 659, 880, 784, 659, 587, 659, 880, 988],
          0.3, 0.35, "triangle", 0.48, true);
        break;
      case "new-year":
        [659, 659, 659, 0, 659, 659, 659, 0, 659, 784, 523, 587, 659, 0, 698, 698, 698, 698, 698, 659, 659, 784, 784, 698, 587, 523].forEach((f, i) => {
          if (f > 0) this.tone(f, 0.18, t + i * 0.15, "sine", 0.48);
        });
        break;
      case "kids-pop":
        this.slide(523, 1568, 0.35, t, "sine", 0.34);
        play4s([523, 659, 784, 1046, 784, 659, 587, 698, 880, 1175, 1046, 880, 1046, 1318, 1568],
          0.24, 0.26, "sine", 0.5, true);
        break;
      case "kids-cartoon":
        play4s([587, 740, 880, 740, 587, 659, 784, 988, 880, 740, 880, 1175, 1480],
          0.27, 0.26, "triangle", 0.48, true);
        break;
      case "cartoon-modern":
        play4s([440, 587, 740, 880, 740, 587, 494, 659, 880, 988, 1175],
          0.32, 0.32, "triangle", 0.46, true);
        break;
      case "labubu":
        play4s([784, 988, 1175, 988, 784, 659, 784, 988, 1318, 1175, 988, 1175, 1568],
          0.28, 0.34, "sine", 0.48, true);
        break;
      case "popit":
        [523, 587, 659, 698, 784, 880, 988, 1046, 988, 880, 784, 880, 988, 1046, 1175, 1318, 1568].forEach((f, i) => {
          this.slide(f * 0.85, f * 1.25, 0.14, t + i * 0.22, "sine", 0.48);
        });
        break;
      case "fixies":
        play4s([659, 784, 659, 880, 784, 659, 587, 698, 880, 988, 880, 784, 988, 1318],
          0.26, 0.22, "square", 0.34, true);
        break;
      case "kolobok":
        play4s([392, 494, 587, 494, 392, 440, 523, 659, 587, 494, 587, 784, 988],
          0.28, 0.3, "triangle", 0.48, true);
        break;
      case "cosmic":
        this.slide(260, 1040, 0.8, t, "sine", 0.4);
        play4s([440, 659, 988, 1318, 988, 659, 523, 784, 1175, 1568, 1760],
          0.32, 0.48, "sine", 0.38, true);
        break;
      case "avatar":
        play4s([330, 494, 659, 740, 659, 494, 370, 554, 740, 988, 1109, 1318],
          0.3, 0.45, "sine", 0.42, true);
        break;
      case "ocean":
        this.slide(220, 660, 0.7, t, "sine", 0.38);
        play4s([392, 494, 587, 740, 587, 494, 392, 440, 587, 740, 880, 988],
          0.3, 0.42, "sine", 0.42, true);
        break;
      case "mechanism":
        play4s([220, 330, 440, 330, 220, 330, 554, 440, 330, 440, 659, 880],
          0.27, 0.24, "square", 0.34, true);
        this.slide(1400, 300, 0.55, t + 3.25, "sine", 0.34);
        break;
      case "circuit":
        play4s([440, 880, 659, 1318, 880, 659, 523, 1046, 784, 1568, 1318, 1760],
          0.28, 0.2, "square", 0.32, true);
        break;
      case "military":
        play4s([349, 440, 523, 440, 349, 440, 523, 698, 523, 698, 880],
          0.32, 0.34, "triangle", 0.46, true);
        break;
      case "retro-8bit":
        play4s([262, 330, 392, 523, 392, 330, 294, 349, 440, 587, 659, 784, 1046],
          0.26, 0.22, "square", 0.36, true);
        break;
      case "classic-wood":
        play4s([330, 415, 494, 659, 494, 415, 370, 440, 554, 659, 831],
          0.32, 0.4, "triangle", 0.48, true);
        break;
      case "leather":
        play4s([294, 370, 440, 554, 440, 370, 330, 415, 494, 659, 740],
          0.32, 0.42, "triangle", 0.46, true);
        break;
      case "paper":
        play4s([523, 659, 784, 659, 523, 587, 698, 880, 784, 988],
          0.34, 0.38, "sine", 0.44, true);
        break;
      case "minimal-light":
        play4s([587, 740, 880, 740, 587, 659, 880, 1175],
          0.42, 0.45, "sine", 0.42, true);
        break;
      default:
        play4s([440, 554, 659, 880, 659, 554, 494, 659, 880, 1109],
          0.34, 0.38, "triangle", 0.48, true);
        break;
    }
  }

  event(type: string, variantIndex = 0, themeId?: string) {
    const tid = themeId || this._theme || "modern-dark";
    const t = this.t();
    if (t === null) return;
    const fam = THEME_FAMILY[tid] || "warm";
    const v = this.nextVariant(tid, type, variantIndex);
    const neg = ["FOUL", "GUTTER", "MISS", "SPLIT", "CAMERA_FAILED", "PIN_FLYOUT", "BOUNCE"].includes(type);
    const big = ["TURKEY", "QUAD", "FIVE_PLUS", "PERFECT", "TRIPLE"].includes(type);
    const spare = type === "SPARE";
    const pitchMul = type === "PERFECT" ? 1.25 : big ? 1.12 : spare ? 0.94 : 1.0;

    if (neg) { this.playNegativeFamily(fam, type, v, t); return; }

    switch (fam) {
      case "katana": {
        if (v === 0) {
          this.slide(2500 * pitchMul, 480, 0.22, t, "sawtooth", 0.45);
          this.tone(1760 * pitchMul, 0.28, t + 0.12, "triangle", 0.5);
          this.thump(t + 0.16, 0.85);
        } else if (v === 1) {
          this.slide(2800, 620, 0.16, t, "sawtooth", 0.45);
          this.slide(2200, 420, 0.18, t + 0.14, "sawtooth", 0.45);
          this.tone(2093 * pitchMul, 0.32, t + 0.26, "sine", 0.5);
        } else if (v === 2) {
          this.thump(t, 0.9);
          this.tone(1568 * pitchMul, 0.35, t + 0.08, "triangle", 0.5);
          this.tone(2349 * pitchMul, 0.28, t + 0.18, "sine", 0.35);
        } else {
          this.slide(1900, 3200, 0.14, t, "triangle", 0.42);
          this.slide(3200, 540, 0.24, t + 0.14, "sawtooth", 0.45);
          this.thump(t + 0.28, 0.85);
        }
        break;
      }
      case "turbo": {
        if (v === 0) {
          this.slide(110, 620 * pitchMul, 0.36, t, "sawtooth", 0.5);
          this.slide(2400, 1150, 0.16, t + 0.34, "sine", 0.45);
        } else if (v === 1) {
          this.slide(130, 480, 0.18, t, "sawtooth", 0.48);
          this.slide(160, 740 * pitchMul, 0.28, t + 0.2, "sawtooth", 0.52);
          this.slide(2600, 1300, 0.15, t + 0.46, "sine", 0.42);
        } else if (v === 2) {
          this.slide(680 * pitchMul, 180, 0.25, t, "sawtooth", 0.45);
          this.slide(180, 820 * pitchMul, 0.32, t + 0.22, "sawtooth", 0.52);
        } else {
          this.thump(t, 0.8);
          this.slide(140, 720 * pitchMul, 0.34, t + 0.06, "sawtooth", 0.5);
          this.tone(1318 * pitchMul, 0.22, t + 0.4, "triangle", 0.42);
        }
        break;
      }
      case "mario": {
        const patterns = [
          [988, 1318, 988, 1318, 1568, 2093],
          [659, 784, 1318, 1046, 1175, 1568],
          [523, 659, 784, 1046, 1318, 1568],
          [784, 988, 1175, 1568, 1976, 2349],
        ];
        const seq = patterns[v].slice(0, big ? 6 : spare ? 3 : 4);
        seq.forEach((f, i) => this.tone(f * pitchMul, 0.085, t + i * 0.075, "square", 0.42));
        break;
      }
      case "arcade": {
        const patterns = [
          [523, 659, 784, 1046, 1318, 1568],
          [440, 554, 659, 880, 1108, 1318],
          [392, 494, 587, 784, 988, 1175],
          [587, 740, 880, 1175, 1480, 1760],
        ];
        const seq = patterns[v].slice(0, big ? 6 : spare ? 3 : 4);
        seq.forEach((f, i) => this.slide(f * pitchMul, f * pitchMul * 1.18, 0.08, t + i * 0.08, "triangle", 0.48));
        break;
      }
      case "tank": {
        this.thump(t, 0.95);
        if (v === 0) {
          this.slide(150, 42, 0.34, t, "sawtooth", 0.58);
          [440, 554, 659].forEach((f, i) => this.tone(f * pitchMul, 0.13, t + 0.18 + i * 0.11, "square", 0.38));
        } else if (v === 1) {
          this.slide(1750, 720, 0.22, t + 0.08, "triangle", 0.45);
          [880, 1175, 1760].forEach((f, i) => this.tone(f * pitchMul, 0.14, t + 0.24 + i * 0.1, "square", 0.4));
        } else if (v === 2) {
          this.thump(t + 0.16, 0.85);
          this.tone(1046 * pitchMul, 0.28, t + 0.26, "triangle", 0.5);
        } else {
          [523, 659, 784, 1046].forEach((f, i) => this.tone(f * pitchMul, 0.11, t + 0.14 + i * 0.08, "square", 0.4));
        }
        break;
      }
      case "oriental": {
        const scales = [
          [293, 329, 370, 440, 494],
          [329, 392, 440, 523, 659],
          [370, 440, 494, 587, 740],
          [440, 494, 587, 659, 880],
        ];
        const sc = scales[v].slice(0, big ? 5 : spare ? 3 : 4);
        sc.forEach((f, i) => {
          this.tone(f * pitchMul, 0.22, t + i * 0.09, "sine", 0.52);
          this.tone(f * pitchMul * 2, 0.16, t + i * 0.09, "triangle", 0.22);
        });
        if (tid === "prince-of-persia") this.slide(1480, 520, 0.32, t + 0.32, "sine", 0.34);
        break;
      }
      case "synthwave": {
        const arps = [
          [220, 261, 329, 392, 440],
          [261, 329, 392, 523, 659],
          [196, 246, 293, 392, 493],
          [174, 220, 261, 349, 440],
        ];
        const arp = arps[v].slice(0, big ? 5 : spare ? 3 : 4);
        arp.forEach((f, i) => {
          this.tone(f * pitchMul, 0.14, t + i * 0.08, "sawtooth", 0.3);
          this.tone((f * pitchMul) / 2, 0.18, t + i * 0.08, "triangle", 0.38);
        });
        break;
      }
      case "mk": {
        this.thump(t, 0.95);
        const riffs = [
          [146, 174, 220, 293, 440],
          [110, 130, 164, 220, 329],
          [164, 196, 246, 329, 493],
          [130, 155, 196, 261, 392],
        ];
        riffs[v].slice(0, big ? 5 : 3).forEach((f, i) => {
          this.tone(f * pitchMul, 0.22, t + i * 0.09, "sawtooth", 0.38);
          this.tone(f * pitchMul * 2, 0.16, t + i * 0.09, "square", 0.2);
        });
        break;
      }
      case "industrial": {
        this.thump(t, 0.72);
        const seqs = [
          [440, 587, 880, 1175],
          [523, 659, 1046, 1318],
          [392, 523, 784, 1046],
          [587, 740, 1175, 1480],
        ];
        seqs[v].slice(0, big ? 4 : 3).forEach((f, i) =>
          this.tone(f * pitchMul, 0.095, t + i * 0.07, "square", 0.36));
        if (tid === "mechanism") this.slide(1250, 340, 0.24, t + 0.26, "sine", 0.3);
        break;
      }
      case "royal": {
        const fanfares = [
          [440, 554, 659, 880, 1108],
          [523, 659, 784, 1046, 1318],
          [392, 494, 587, 784, 988],
          [587, 740, 880, 1175, 1480],
        ];
        fanfares[v].slice(0, big ? 5 : 4).forEach((f, i) => {
          this.tone(f * pitchMul, 0.18, t + i * 0.1, "triangle", 0.54);
          this.tone(f * pitchMul * 1.5, 0.22, t + i * 0.1, "sine", 0.26);
        });
        break;
      }
      case "stadium": {
        if (v % 2 === 0) this.tone(2850, 0.11, t, "sine", 0.3);
        const chants = [
          [523, 659, 784, 1046, 1318],
          [392, 523, 659, 784, 1046],
          [440, 554, 659, 880, 1108],
          [587, 659, 880, 1175, 1318],
        ];
        chants[v].slice(0, big ? 5 : 4).forEach((f, i) =>
          this.tone(f * pitchMul, 0.14, t + 0.12 + i * 0.085, "triangle", 0.54));
        break;
      }
      case "playful": {
        const tunes = [
          [523, 659, 784, 1046, 1318],
          [659, 784, 988, 1318, 1568],
          [587, 740, 880, 1175, 1480],
          [494, 622, 740, 988, 1244],
        ];
        tunes[v].slice(0, big ? 5 : 4).forEach((f, i) =>
          this.tone(f * pitchMul, 0.13, t + i * 0.075, "sine", 0.52));
        break;
      }
      case "cosmic": {
        if (v === 0) this.slide(360, 1280 * pitchMul, 0.4, t, "sine", 0.45);
        else if (v === 1) this.slide(520, 1560 * pitchMul, 0.38, t, "triangle", 0.4);
        const pads = [
          [523, 784, 1046, 1318],
          [659, 988, 1318, 1976],
          [440, 659, 880, 1108],
          [587, 880, 1175, 1760],
        ];
        pads[v].forEach((f, i) =>
          this.tone(f * pitchMul, 0.24, t + 0.14 + i * 0.085, "sine", 0.38));
        break;
      }
      default: {
        const chords = [
          [523, 659, 784, 1046, 1318],
          [440, 554, 659, 880, 1108],
          [392, 494, 587, 784, 988],
          [349, 440, 523, 698, 880],
        ];
        chords[v].slice(0, big ? 5 : 4).forEach((f, i) =>
          this.tone(f * pitchMul, 0.16, t + i * 0.09, "triangle", 0.52));
        break;
      }
    }
  }

  private playNegativeFamily(fam: SoundFamily, type: string, v: number, t: number) {
    const isSplit = type === "SPLIT";
    switch (fam) {
      case "mario": case "arcade": {
        const down = [
          [494, 370, 293, 220, 146],
          [523, 415, 311, 233, 155],
          [440, 349, 261, 196, 130],
          [587, 466, 349, 261, 174],
        ];
        down[v].forEach((f, i) => this.tone(f, 0.09, t + i * 0.085, "square", 0.42));
        break;
      }
      case "katana": case "mk": case "tank": {
        this.thump(t, 0.85);
        this.slide(v % 2 === 0 ? 920 : 640, isSplit ? 220 : 85, 0.45, t + 0.05, "sawtooth", 0.48);
        break;
      }
      case "turbo": {
        this.slide(1350 - v * 120, 420, 0.42, t, "sawtooth", 0.45);
        this.slide(260, 70, 0.4, t + 0.12, "square", 0.38);
        break;
      }
      case "stadium": {
        this.tone(2450, 0.25, t, "sine", 0.35);
        this.slide(240, 95, 0.42, t + 0.16, "sawtooth", 0.45);
        break;
      }
      default: {
        const startF = 340 + v * 45;
        this.slide(startF, isSplit ? 190 : 95, 0.48, t, v % 2 === 0 ? "triangle" : "sine", 0.5);
        if (v >= 2) this.thump(t + 0.18, 0.6);
        break;
      }
    }
  }

  // ─── Публичный API: обёртки совместимости ───
  strike() { this.event("STRIKE", 0); }
  spare() { this.event("SPARE", 0); }
  double() { this.event("DOUBLE", 0); }
  triple() { this.event("TRIPLE", 0); }
  turkey() { this.event("TURKEY", 0); }
  quad() { this.event("QUAD", 0); }
  fivePlus() { this.event("FIVE_PLUS", 0); }
  perfect() { this.event("PERFECT", 0); }
  foul() { this.event("FOUL", 0); }
  gutter() { this.event("GUTTER", 0); }
  miss() { this.event("MISS", 0); }
  split() { this.event("SPLIT", 0); }
  cameraFailed() { this.event("CAMERA_FAILED", 0); }

  tvMessage(style: string = "default") {
    const t = this.t();
    if (t === null) return;
    if (style === "celebration") {
      [784, 1046, 1318].forEach((f, i) => this.tone(f, 0.12, t + i * 0.1, "triangle", 0.6));
    } else if (style === "warning") {
      this.tone(440, 0.2, t, "square", 0.5);
      this.tone(440, 0.2, t + 0.25, "square", 0.5);
    } else if (style === "fun") {
      this.slide(400, 1200, 0.3, t, "sine", 0.5);
    } else {
      this.tone(880, 0.15, t, "sine", 0.5);
      this.tone(1318, 0.2, t + 0.12, "sine", 0.4);
    }
  }

  button() { const now = this.t(); if (now !== null) this.tone(880, 0.05, now, "sine", 0.2); }
}

export const tvSounds = new TVSoundEngine();
