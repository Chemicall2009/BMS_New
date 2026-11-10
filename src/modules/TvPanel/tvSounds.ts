// tvSounds.ts — Web Audio API synthesized sounds for TV panel.
// No audio files needed — pure oscillator synthesis, works offline.

class TVSoundEngine {
  private ctx: AudioContext | null = null;
  private enabled = true;
  private _volume = 0.55;
  private unlocked = false;

  init() {
    if (this.ctx) return this.ctx;
    try {
      const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AC();
    } catch { return null; }
    // Persist mute across reloads
    try {
      const saved = localStorage.getItem("tv_sound_muted");
      if (saved === "1") this.enabled = false;
    } catch {}
    return this.ctx;
  }

  async unlock() {
    const ctx = this.init();
    if (!ctx) return;
    if (ctx.state === "suspended") {
      try { await ctx.resume(); } catch {}
    }
    this.unlocked = ctx.state === "running";
  }

  get isEnabled() { return this.enabled; }
  setEnabled(v: boolean) {
    this.enabled = v;
    try { localStorage.setItem("tv_sound_muted", v ? "0" : "1"); } catch {}
  }
  setVolume(v: number) { this._volume = Math.max(0, Math.min(1, v)); }

  private ensure(): AudioContext | null {
    // v4.1: autoplay guard — не играть пока не unlocked
    const ctx = this.init();
    if (!ctx) return null;
    if (ctx.state === "suspended") {
      // Попытка resume — но НЕ ждём (browser может блокировать без gesture)
      if (this.unlocked) ctx.resume().catch(() => {});
      return null;  // не играем
    }
    return this.enabled ? ctx : null;
  }

  private tone(freq: number, dur: number, when: number, type: OscillatorType = "sine", gain = 1) {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(this._volume * gain, when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(when); osc.stop(when + dur + 0.05);
  }

  private slide(from: number, to: number, dur: number, when: number, type: OscillatorType = "sine", gain = 1) {
    const ctx = this.ensure();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(from, when);
    osc.frequency.exponentialRampToValueAtTime(to, when + dur);
    g.gain.setValueAtTime(0.0001, when);
    g.gain.exponentialRampToValueAtTime(this._volume * gain, when + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0001, when + dur);
    osc.connect(g); g.connect(ctx.destination);
    osc.start(when); osc.stop(when + dur + 0.05);
  }

  private thump(when: number, gain = 0.7) {
    this.slide(180, 60, 0.2, when, "sine", gain);
    this.tone(80, 0.15, when, "sine", gain * 0.5);
  }

  private t() { return this.ensure()?.currentTime || 0; }

  // ─── EVENT SOUNDS ────────────────────────────────────────────────────
  strike() {
    const t = this.t();
    this.tone(523, 0.12, t, "triangle", 0.5);
    this.tone(659, 0.12, t + 0.10, "triangle", 0.5);
    this.tone(784, 0.12, t + 0.20, "triangle", 0.5);
    this.tone(1046, 0.35, t + 0.30, "triangle", 0.7);
    this.tone(1568, 0.2, t + 0.40, "sine", 0.3);
  }

  spare() {
    const t = this.t();
    this.tone(659, 0.14, t, "triangle", 0.5);
    this.tone(784, 0.14, t + 0.12, "triangle", 0.5);
    this.tone(1046, 0.30, t + 0.24, "triangle", 0.7);
  }

  double() {
    const t = this.t();
    [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.12, t + i * 0.09, "triangle", 0.55));
    this.tone(1318, 0.3, t + 0.4, "sine", 0.5);
  }

  triple() {
    const t = this.t();
    [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.1, t + i * 0.075, "triangle", 0.55 + i * 0.03));
    this.tone(1568, 0.3, t + 0.45, "sine", 0.5);
  }

  turkey() {
    const t = this.t();
    [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => this.tone(f, 0.12, t + i * 0.08, "triangle", 0.55 + i * 0.04));
    this.tone(2093, 0.4, t + 0.5, "sine", 0.5);
    this.tone(1568, 0.3, t + 0.55, "triangle", 0.3);
  }

  quad() {
    const t = this.t();
    [523, 659, 784, 1046, 1318, 1568, 2093].forEach((f, i) =>
      this.tone(f, 0.1, t + i * 0.07, "triangle", 0.5 + i * 0.03));
    this.tone(2616, 0.35, t + 0.55, "sine", 0.5);
  }

  fivePlus() {
    const t = this.t();
    [523, 587, 659, 784, 880, 1046, 1174, 1318].forEach((f, i) =>
      this.tone(f, 0.09, t + i * 0.06, "triangle", 0.5 + i * 0.04));
    this.tone(1568, 0.4, t + 0.55, "sine", 0.55);
    this.tone(2093, 0.3, t + 0.65, "triangle", 0.4);
    this.slide(1046, 2093, 0.4, t + 0.7, "sine", 0.4);
  }

  perfect() {
    const t = this.t();
    // Long triumphant fanfare
    [523, 659, 784, 1046, 1318, 1568, 2093, 2616].forEach((f, i) =>
      this.tone(f, 0.12, t + i * 0.08, "triangle", 0.5 + i * 0.04));
    this.slide(1046, 2093, 0.6, t + 0.7, "sine", 0.5);
    this.slide(1568, 2616, 0.5, t + 0.8, "triangle", 0.4);
  }

  foul() {
    const t = this.t();
    this.slide(220, 80, 0.5, t, "sawtooth", 0.6);
    this.slide(160, 60, 0.4, t + 0.3, "square", 0.4);
  }

  gutter() {
    const t = this.t();
    this.slide(400, 120, 0.6, t, "sine", 0.5);
    this.slide(200, 80, 0.4, t + 0.4, "sine", 0.3);
  }

  miss() {
    this.thump(this.t(), 0.5);
  }

  split() {
    const t = this.t();
    this.tone(440, 0.15, t, "square", 0.4);
    this.tone(622, 0.15, t + 0.15, "square", 0.4);
    this.slide(622, 415, 0.3, t + 0.3, "triangle", 0.4);
  }

  cameraFailed() {
    const t = this.t();
    this.tone(220, 0.15, t, "square", 0.5);
    this.tone(220, 0.15, t + 0.25, "square", 0.5);
    this.tone(220, 0.25, t + 0.5, "square", 0.5);
  }

  // ─── 5 flavour variants for event sounds ─────────────────────────────
  /** Play event sound, flavour 0..4 (matches animation variant index). */
  event(type: string, variantIndex = 0) {
    const t = this.t();
    const f = ((variantIndex % 5) + 5) % 5;
    const neg = ["FOUL", "GUTTER", "MISS", "SPLIT", "CAMERA_FAILED"].includes(type);
    const notesMap: Record<string, number[]> = {
      STRIKE:    [523, 659, 784, 1046],
      SPARE:     [659, 784, 1046],
      DOUBLE:    [523, 659, 784, 1046],
      TRIPLE:    [523, 659, 784, 1046, 1318],
      TURKEY:    [523, 659, 784, 1046, 1318, 1568],
      QUAD:      [523, 659, 784, 1046, 1318, 1568, 2093],
      FIVE_PLUS: [523, 587, 659, 784, 880, 1046, 1318],
      PERFECT:   [523, 659, 784, 1046, 1318, 1568, 2093, 2616],
      FOUL:      [233, 196, 155, 116],
      GUTTER:    [392, 311, 233, 155],
      MISS:      [311, 247, 185],
      SPLIT:     [440, 622, 415, 311],
    };
    const notes = notesMap[type] || [523, 659, 784];

    if (neg) {
      switch (f) {
        case 0:
          this.slide(240, 90, 0.5, t, "sawtooth", 0.6);
          break;
        case 1:
          this.thump(t, 0.8);
          this.slide(120, 45, 0.4, t + 0.05, "square", 0.45);
          break;
        case 2:
          notes.forEach((n, i) => this.tone(n, 0.09, t + i * 0.09, "square", 0.45));
          break;
        case 3:
          notes.forEach((n, i) => this.slide(n, n * 0.6, 0.22, t + i * 0.12, "sine", 0.5));
          break;
        default:
          notes.forEach((n, i) => this.tone(n / 2, 0.22, t + i * 0.13, "sawtooth", 0.35));
          break;
      }
      return;
    }

    switch (f) {
      case 0: // classic anthem
        notes.forEach((n, i) => this.tone(n, 0.12, t + i * 0.09, "triangle", 0.55 + i * 0.03));
        this.tone(notes[notes.length - 1] * 1.5, 0.3, t + notes.length * 0.09, "sine", 0.4);
        break;
      case 1: // boom + sparkle
        this.thump(t, 0.85);
        this.slide(110, 40, 0.35, t, "sine", 0.7);
        notes.slice(0, 3).forEach((n, i) => this.tone(n, 0.14, t + 0.10 + i * 0.08, "triangle", 0.5));
        this.tone(notes[notes.length - 1] * 2, 0.25, t + 0.4, "sine", 0.3);
        break;
      case 2: // retro chiptune
        notes.forEach((n, i) => this.tone(n, 0.07, t + i * 0.055, "square", 0.35));
        this.tone(notes[0] / 2, 0.12, t, "square", 0.25);
        break;
      case 3: // magic glissando
        this.slide(380, 1700, 0.45, t, "sine", 0.5);
        notes.forEach((n, i) => this.tone(n * 2, 0.22, t + 0.25 + i * 0.07, "sine", 0.22));
        break;
      default: // stadium saw stack
        notes.forEach((n, i) => {
          this.tone(n, 0.18, t + i * 0.11, "sawtooth", 0.22);
          this.tone(n * 1.005, 0.18, t + i * 0.11, "sawtooth", 0.18);
        });
        this.tone(notes[0] / 2, 0.5, t, "sine", 0.45);
        break;
    }
  }

  // ─── TV MESSAGE from admin ───────────────────────────────────────────
  tvMessage(style: string = "default") {
    const t = this.t();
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

  // ─── UI sounds ───────────────────────────────────────────────────────
  button() {
    this.tone(880, 0.05, this.t(), "sine", 0.2);
  }
}

export const tvSounds = new TVSoundEngine();
