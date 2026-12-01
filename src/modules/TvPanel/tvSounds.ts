// TV_SOUNDS_DISTINCT_V1 — 41 тема с уникальными мотивами, волнами, FX и 4 уровнями качества
// Совместимый API: event(), welcome(), gameOver(), setVolume(), setEnabled(), setQuality(), setTheme()

type NoteStep = [number, number, number]; // [freq, delaySec, durSec]
type FxKind = "coin_pop"|"hijaz_spark"|"waka_gulp"|"katana_slash"|"turbo_rev"|"tank_boom"|"gong"|"retro_jump"|"crystal_chime"|"laser_zap"|"matrix_blip"|"wood_knock"|"radar_ping"|"vice_sweep"|"crowd_roar"|"bubble_pop"|"gear_click"|"sleigh_bell"|"arcade_fanfare";

interface ThemeSpec {
  wave: OscillatorType;
  bassWave: OscillatorType;
  fx: FxKind;
  reverbWet: number;
  winVars: NoteStep[][];
  spareVars: NoteStep[][];
  loseVars: NoteStep[][];
  welcome: NoteStep[];
}

const NEG_EVENTS = new Set(["FOUL","GUTTER","MISS","SPLIT","CAMERA_FAILED","PIN_FLYOUT","BOUNCE"]);
const BIG_EVENTS = new Set(["TURKEY","QUAD","FIVE_PLUS","PERFECT","TRIPLE"]);

function makeWinLose(scale: number[]): { winVars: NoteStep[][]; spareVars: NoteStep[][]; loseVars: NoteStep[][] } {
  const [n1,n2,n3,n4,n5,n6,n7,n8] = scale;
  return {
    winVars: [
      [[n1,0,0.08],[n3,0.08,0.08],[n5,0.16,0.09],[n6,0.25,0.09],[n8,0.35,0.34]],
      [[n3,0,0.08],[n5,0.08,0.08],[n6,0.16,0.08],[n8,0.24,0.12],[n7,0.38,0.34]],
      [[n2,0,0.08],[n4,0.08,0.08],[n6,0.16,0.09],[n7,0.25,0.09],[n8,0.35,0.34]],
      [[n5,0,0.07],[n6,0.08,0.07],[n7,0.16,0.08],[n8,0.24,0.36]],
    ],
    spareVars: [
      [[n2,0,0.08],[n4,0.09,0.08],[n6,0.18,0.26]],
      [[n3,0,0.08],[n5,0.09,0.08],[n7,0.18,0.26]],
      [[n1,0,0.08],[n3,0.09,0.08],[n5,0.18,0.26]],
      [[n4,0,0.08],[n6,0.09,0.08],[n8,0.18,0.26]],
    ],
    loseVars: [
      [[n6,0,0.12],[n5,0.13,0.12],[n3,0.26,0.14],[n1,0.41,0.34]],
      [[n7,0,0.12],[n6,0.13,0.12],[n4,0.26,0.14],[n2,0.41,0.34]],
      [[n5,0,0.12],[n4,0.13,0.12],[n2,0.26,0.14],[n1,0.41,0.34]],
      [[n4,0,0.12],[n3,0.13,0.12],[n2,0.26,0.14],[n1,0.41,0.36]],
    ],
  };
}

function makeWelcome(scale: number[]): NoteStep[] {
  const [n1,n2,n3,n4,n5,n6,n7,n8] = scale;
  return [
    [n1,0,0.18],[n3,0.20,0.18],[n5,0.40,0.18],[n6,0.60,0.20],[n8,0.82,0.28],
    [n6,1.18,0.16],[n5,1.36,0.16],[n3,1.56,0.18],[n2,1.76,0.22],[n1,2.00,0.34],
    [n3,2.42,0.16],[n5,2.60,0.16],[n6,2.78,0.18],[n7,2.98,0.18],[n8,3.18,0.52],
  ];
}

// ─── Уникальные профили для каждой из 41 темы ───
const SPECS: Record<string, ThemeSpec> = {};

// Ручные профили для ключевых тем с уникальными масштабами и FX
const MANUAL: Record<string, [OscillatorType, OscillatorType, FxKind, number, number[]]> = {
  "mario":            ["square",   "square",   "coin_pop",       0.10, [523,659,784,1047,1319,1568,2093,2637]],
  "pacman":           ["triangle", "square",   "waka_gulp",      0.08, [494,523,622,659,740,784,988,1046]],
  "zohan":            ["sawtooth", "triangle", "hijaz_spark",    0.20, [330,349,415,440,494,523,622,659]],
  "kill-bill":        ["sawtooth", "sine",     "katana_slash",   0.18, [220,262,294,330,392,440,523,587]],
  "jdm":              ["sawtooth", "sawtooth", "turbo_rev",      0.16, [330,440,554,659,740,880,988,1109]],
  "mortal-kombat":    ["sawtooth", "sawtooth", "gong",           0.24, [220,247,262,294,330,349,392,440]],
  "wot":              ["square",   "sawtooth", "tank_boom",      0.18, [196,262,330,392,440,523,659,784]],
  "military":         ["triangle", "sine",     "tank_boom",      0.14, [262,330,349,392,440,523,659,698]],
  "japan":            ["sine",     "sine",     "hijaz_spark",    0.20, [294,330,349,440,494,587,659,740]],
  "prince-of-persia": ["sine",     "triangle", "hijaz_spark",    0.22, [294,311,370,392,440,466,587,740]],
  "gta6":             ["sawtooth", "triangle", "vice_sweep",     0.22, [261,329,392,523,659,784,988,1175]],
  "football":         ["triangle", "sine",     "crowd_roar",     0.20, [392,523,659,784,880,1047,1175,1319]],
  "handoff":          ["sawtooth", "triangle", "crowd_roar",     0.16, [440,554,659,880,988,1109,1319,1480]],
  "pro-league":       ["triangle", "sine",     "crowd_roar",     0.18, [330,440,659,587,659,880,784,988]],
  "kuban":            ["triangle", "sine",     "wood_knock",     0.16, [392,494,587,659,587,494,392,784]],
  "russia":           ["triangle", "sine",     "wood_knock",     0.18, [262,349,330,392,440,523,494,659]],
  "royal-gold":       ["triangle", "sine",     "crystal_chime",  0.22, [392,494,587,784,988,1175,1319,1568]],
  "cyber-neon":       ["sawtooth", "sine",     "laser_zap",      0.20, [330,494,659,988,659,494,392,784]],
  "neon-night":       ["triangle", "sine",     "vice_sweep",     0.18, [294,440,587,740,587,440,330,880]],
  "matrix-green":     ["sawtooth", "sine",     "matrix_blip",    0.12, [220,262,330,392,440,523,659,784]],
  "cosmic":           ["sine",     "sine",     "radar_ping",     0.26, [261,330,440,523,659,784,988,1318]],
  "avatar":           ["sine",     "triangle", "radar_ping",     0.24, [330,494,659,740,659,494,370,988]],
  "ocean":            ["sine",     "sine",     "bubble_pop",     0.22, [262,330,392,494,587,659,784,988]],
  "minecraft":        ["sine",     "triangle", "wood_knock",     0.14, [370,440,554,659,554,440,370,740]],
  "lego-classic":     ["square",   "triangle", "coin_pop",       0.10, [523,659,784,659,784,1047,784,1319]],
  "new-year":         ["sine",     "triangle", "sleigh_bell",    0.16, [659,659,659,784,523,587,659,698]],
  "kids-pop":         ["sine",     "triangle", "bubble_pop",     0.10, [523,659,784,1047,784,659,587,880]],
  "kids-cartoon":     ["triangle", "sine",     "arcade_fanfare", 0.10, [587,740,880,740,587,659,784,988]],
  "cartoon-modern":   ["triangle", "sine",     "arcade_fanfare", 0.12, [440,587,740,880,740,587,494,988]],
  "labubu":           ["sine",     "triangle", "bubble_pop",     0.14, [784,988,1175,988,784,659,784,1318]],
  "popit":            ["sine",     "triangle", "bubble_pop",     0.10, [523,587,659,698,784,880,988,1046]],
  "fixies":           ["square",   "triangle", "gear_click",     0.10, [659,784,659,880,784,659,587,988]],
  "kolobok":          ["triangle", "sine",     "wood_knock",     0.12, [392,494,587,494,392,440,523,784]],
  "classic-wood":     ["triangle", "sine",     "wood_knock",     0.14, [330,415,494,659,494,415,370,554]],
  "leather":          ["triangle", "sine",     "wood_knock",     0.16, [294,370,440,554,440,370,330,494]],
  "paper":            ["sine",     "sine",     "crystal_chime",  0.10, [523,659,784,659,523,587,698,880]],
  "circuit":          ["square",   "sine",     "matrix_blip",    0.12, [440,880,659,1318,880,659,523,1046]],
  "mechanism":        ["square",   "sawtooth", "gear_click",     0.14, [220,330,440,330,220,330,554,440]],
  "modern-dark":      ["triangle", "sine",     "arcade_fanfare", 0.12, [440,554,659,880,659,554,494,659]],
  "minimal-light":    ["sine",     "sine",     "crystal_chime",  0.08, [587,740,880,740,587,659,880,1175]],
};

// Генерируем полные спеки для всех тем
for (const [key, [wave, bassWave, fx, reverbWet, scale]] of Object.entries(MANUAL)) {
  const vars = makeWinLose(scale);
  SPECS[key] = {
    wave, bassWave, fx, reverbWet,
    ...vars,
    welcome: makeWelcome(scale),
  };
}

function getSpec(id: string): ThemeSpec {
  return SPECS[id] || SPECS["modern-dark"];
}

function hashCode(str: string): number {
  let h = 0;
  for (let i = 0; i < str.length; i++) { h = ((h << 5) - h + str.charCodeAt(i)) | 0; }
  return Math.abs(h);
}

class TVSoundEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private enabled = true;
  private _volume = 0.55;
  private unlocked = false;
  private _theme = "modern-dark";
  private _quality: 1|2|3|4 = 3;
  private lastVarByKey: Record<string, number> = {};

  init(): AudioContext | null {
    if (this.ctx) return this.ctx;
    try {
      const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AC();
    } catch { return null; }
    try {
      if (localStorage.getItem("tv_sound_muted") === "1") this.enabled = false;
      const q = Number(localStorage.getItem("tv_sound_quality"));
      if (q >= 1 && q <= 4) this._quality = q as 1|2|3|4;
    } catch {}
    if (this.ctx) {
      try {
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = this.enabled ? this._volume : 0;
        this.masterGain.connect(this.ctx.destination);
        // Procedural reverb
        const len = Math.max(1, Math.floor(this.ctx.sampleRate * 1.5));
        const imp = this.ctx.createBuffer(2, len, this.ctx.sampleRate);
        for (let c = 0; c < 2; c++) {
          const d = imp.getChannelData(c);
          for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3.0);
        }
        const conv = this.ctx.createConvolver(); conv.buffer = imp;
        this.wetGain = this.ctx.createGain();
        this.wetGain.gain.value = 0.12;
        this.masterGain.connect(conv);
        conv.connect(this.wetGain);
        this.wetGain.connect(this.ctx.destination);
      } catch {}
    }
    return this.ctx;
  }

  async unlock() {
    const ctx = this.init(); if (!ctx) return;
    if (ctx.state === "suspended") { try { await ctx.resume(); } catch {} }
    this.unlocked = ctx.state === "running";
  }

  setTheme(id?: string) {
    if (!id) return; this._theme = id;
    if (this.ctx && this.wetGain) {
      const spec = getSpec(id);
      const wet = this._quality < 3 ? 0 : spec.reverbWet;
      try { this.wetGain.gain.setTargetAtTime(wet, this.ctx.currentTime, 0.05); } catch {}
    }
  }
  get currentTheme() { return this._theme; }
  get isEnabled() { return this.enabled; }
  setEnabled(v: boolean) {
    this.enabled = v;
    try { localStorage.setItem("tv_sound_muted", v ? "0" : "1"); } catch {}
    if (this.ctx && this.masterGain) {
      try { this.masterGain.gain.setTargetAtTime(v ? this._volume : 0, this.ctx.currentTime, 0.015); } catch {}
    }
  }
  setVolume(v: number) {
    this._volume = Math.max(0, Math.min(1, v));
    if (this.ctx && this.masterGain) {
      try { this.masterGain.gain.setTargetAtTime(this.enabled ? this._volume : 0, this.ctx.currentTime, 0.015); } catch {}
    }
  }
  get quality() { return this._quality; }
  setQuality(q: number) {
    this._quality = Math.max(1, Math.min(4, Math.round(Number(q) || 3))) as 1|2|3|4;
    try { localStorage.setItem("tv_sound_quality", String(this._quality)); } catch {}
    this.setTheme(this._theme);
  }

  get isUnlocked(): boolean {
    return !!this.ctx && this.ctx.state === "running";
  }

  private ensure(): AudioContext | null {
    if (!this.enabled) return null;
    const ctx = this.init(); if (!ctx) return null;
    if (ctx.state === "suspended") {
      ctx.resume().catch(() => {});
      if (ctx.state === "suspended") return null;
    }
    this.unlocked = true;
    return ctx;
  }

  private scheduleNotes(spec: ThemeSpec, notes: NoteStep[], quality: number) {
    const ctx = this.ensure();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const speedScale = quality === 1 ? 0.95 : quality === 2 ? 1.0 : quality === 3 ? 1.04 : 1.08;
    const dest = this.masterGain;

    for (let idx = 0; idx < notes.length; idx++) {
      const [freq, delay, dur] = notes[idx];
      if (freq <= 0) continue;
      const startT = now + delay / speedScale;
      const durT = dur / speedScale;

      // Main voice
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = quality === 1 ? "square" : spec.wave;
      osc.frequency.setValueAtTime(freq, startT);
      g.gain.setValueAtTime(0.0001, startT);
      g.gain.linearRampToValueAtTime(Math.max(0.001, 0.24 * (quality === 4 ? 1.2 : 1)), startT + 0.015);
      g.gain.exponentialRampToValueAtTime(0.0001, startT + durT);
      osc.connect(g); g.connect(dest);
      osc.start(startT); osc.stop(startT + durT + 0.02);

      // Bass layer (every 2nd note, quality >= 2)
      if (idx % 2 === 0 && quality >= 2) {
        const bOsc = ctx.createOscillator();
        const bG = ctx.createGain();
        bOsc.type = spec.bassWave;
        bOsc.frequency.setValueAtTime(freq / 2, startT);
        bG.gain.setValueAtTime(0.12, startT);
        bG.gain.exponentialRampToValueAtTime(0.001, startT + durT * 1.2);
        bOsc.connect(bG); bG.connect(dest);
        bOsc.start(startT); bOsc.stop(startT + durT * 1.2 + 0.02);
      }

      // Ultra chorus (quality 4: detuned second voice)
      if (quality === 4) {
        const cOsc = ctx.createOscillator();
        const cG = ctx.createGain();
        cOsc.type = spec.wave;
        cOsc.frequency.setValueAtTime(freq, startT);
        cOsc.detune.value = 7;
        cG.gain.setValueAtTime(0.0001, startT + 0.006);
        cG.gain.linearRampToValueAtTime(0.14, startT + 0.02);
        cG.gain.exponentialRampToValueAtTime(0.0001, startT + durT * 1.1);
        cOsc.connect(cG); cG.connect(dest);
        cOsc.start(startT + 0.006); cOsc.stop(startT + durT * 1.1 + 0.02);
      }
    }
  }

  private triggerFx(spec: ThemeSpec) {
    const ctx = this.ensure();
    if (!ctx || !this.masterGain) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    const dest = this.masterGain;

    switch (spec.fx) {
      case "coin_pop":
        osc.type = "square";
        osc.frequency.setValueAtTime(988, now);
        osc.frequency.setValueAtTime(1319, now + 0.09);
        g.gain.setValueAtTime(0.2, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
        osc.start(now); osc.stop(now + 0.28); break;
      case "hijaz_spark":
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(1760, now + 0.25);
        g.gain.setValueAtTime(0.18, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.35);
        osc.start(now); osc.stop(now + 0.35); break;
      case "waka_gulp":
        osc.type = "triangle";
        osc.frequency.setValueAtTime(300, now);
        osc.frequency.linearRampToValueAtTime(750, now + 0.12);
        g.gain.setValueAtTime(0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.start(now); osc.stop(now + 0.16); break;
      case "katana_slash":
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(2400, now);
        osc.frequency.exponentialRampToValueAtTime(400, now + 0.22);
        g.gain.setValueAtTime(0.2, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.start(now); osc.stop(now + 0.3); break;
      case "turbo_rev":
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(90, now);
        osc.frequency.exponentialRampToValueAtTime(480, now + 0.3);
        g.gain.setValueAtTime(0.18, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now); osc.stop(now + 0.4); break;
      case "tank_boom":
        osc.type = "sine";
        osc.frequency.setValueAtTime(150, now);
        osc.frequency.exponentialRampToValueAtTime(40, now + 0.35);
        g.gain.setValueAtTime(0.3, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now); osc.stop(now + 0.4); break;
      case "gong":
        osc.type = "sine";
        osc.frequency.setValueAtTime(120, now);
        g.gain.setValueAtTime(0.25, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
        osc.start(now); osc.stop(now + 1.2); break;
      case "retro_jump":
        osc.type = "square";
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.linearRampToValueAtTime(800, now + 0.15);
        g.gain.setValueAtTime(0.18, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.start(now); osc.stop(now + 0.2); break;
      case "crystal_chime":
        osc.type = "sine";
        osc.frequency.setValueAtTime(1319, now);
        g.gain.setValueAtTime(0.15, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.8);
        osc.start(now); osc.stop(now + 0.8); break;
      case "laser_zap":
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(1800, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.18);
        g.gain.setValueAtTime(0.16, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.start(now); osc.stop(now + 0.22); break;
      case "matrix_blip":
        osc.type = "square";
        osc.frequency.setValueAtTime(880, now);
        osc.frequency.setValueAtTime(440, now + 0.06);
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now); osc.stop(now + 0.12); break;
      case "wood_knock":
        osc.type = "triangle";
        osc.frequency.setValueAtTime(800, now);
        osc.frequency.exponentialRampToValueAtTime(200, now + 0.08);
        g.gain.setValueAtTime(0.22, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now); osc.stop(now + 0.12); break;
      case "radar_ping":
        osc.type = "sine";
        osc.frequency.setValueAtTime(1200, now);
        g.gain.setValueAtTime(0.16, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        osc.start(now); osc.stop(now + 0.5); break;
      case "vice_sweep":
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(200, now);
        osc.frequency.linearRampToValueAtTime(1200, now + 0.3);
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.4);
        osc.start(now); osc.stop(now + 0.4); break;
      case "crowd_roar":
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(180, now);
        osc.frequency.linearRampToValueAtTime(320, now + 0.4);
        g.gain.setValueAtTime(0.12, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.6);
        osc.start(now); osc.stop(now + 0.6); break;
      default: // bubble_pop, gear_click, sleigh_bell, arcade_fanfare
        osc.type = "sine";
        osc.frequency.setValueAtTime(523, now);
        osc.frequency.exponentialRampToValueAtTime(1047, now + 0.2);
        g.gain.setValueAtTime(0.15, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.start(now); osc.stop(now + 0.25); break;
    }
    osc.connect(g); g.connect(dest);
  }

  // ─── Public API (compatible with TvPanel.tsx calls) ───

  event(type: string, variantIndex = 0, themeId?: string) {
    const tid = themeId || this._theme;
    const spec = getSpec(tid);
    const isNeg = NEG_EVENTS.has(type);
    const isBig = BIG_EVENTS.has(type);

    let pool: NoteStep[][];
    if (isNeg) pool = spec.loseVars;
    else if (type === "SPARE") pool = spec.spareVars;
    else pool = spec.winVars;

    const key = `${tid}:${type}`;
    const prev = this.lastVarByKey[key];
    let vIdx = variantIndex !== undefined ? ((variantIndex % 4) + 4) % 4 : ((prev ?? -1) + 1) % 4;
    if (variantIndex === undefined && prev === vIdx) vIdx = (vIdx + 1) % 4;
    this.lastVarByKey[key] = vIdx;

    const chosen = pool[vIdx] || pool[0];
    this.scheduleNotes(spec, chosen, this._quality);
    this.triggerFx(spec);

    if (isBig) {
      setTimeout(() => {
        const extra = pool[Math.floor(Math.random() * pool.length)];
        this.scheduleNotes(spec, extra, this._quality);
      }, 350);
    }
  }

  welcome(themeId?: string) {
    const tid = themeId || this._theme;
    this._theme = tid;
    const spec = getSpec(tid);
    this.scheduleNotes(spec, spec.welcome, this._quality);
    this.triggerFx(spec);
  }

  gameStart(themeId?: string) { this.welcome(themeId); }

  gameOver(themeId?: string) {
    const tid = themeId || this._theme;
    const spec = getSpec(tid);
    // Play lose motif slowly as a farewell cadence
    const farewell = spec.loseVars[0].map(([f, d, dur]) => [f, d * 1.5, dur * 1.8] as NoteStep);
    this.scheduleNotes(spec, farewell, this._quality);
  }

  // Stubs for compatibility
  strike() { this.event("STRIKE"); }
  spare() { this.event("SPARE"); }
  double() { this.event("DOUBLE"); }
  triple() { this.event("TRIPLE"); }
  turkey() { this.event("TURKEY"); }
  quad() { this.event("QUAD"); }
  fivePlus() { this.event("FIVE_PLUS"); }
  perfect() { this.event("PERFECT"); }
  foul() { this.event("FOUL"); }
  gutter() { this.event("GUTTER"); }
  miss() { this.event("MISS"); }
  split() { this.event("SPLIT"); }
  cameraFailed() { this.event("CAMERA_FAILED"); }
  ballRoll() {}
  pinAction() {}
  countdown() {}
  turnChange() {}
  tvMessage() {}
  button() {}
}

export const tvSounds = new TVSoundEngine();
if (typeof window !== "undefined") {
  const _unlockOnce = () => { tvSounds.unlock().catch(() => {}); };
  window.addEventListener("pointerdown", _unlockOnce, { passive: true });
  window.addEventListener("keydown", _unlockOnce, { passive: true });
}
