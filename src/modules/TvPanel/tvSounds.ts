/**
 * TV SOUND ENGINE V6 ULTRA — Студийный звуковой движок
 * Жёсткая шина: Category → Compressor → Dry/Wet → Master → Limiter → destination
 * Никаких bypass на ctx.destination. 41 тема × 4 вариации × 4 качества.
 * Q4 Ultra: стерео-хорус ±7¢ + StereoPanner + sub-bass LP + shimmer + crystal echo + тематический FX
 */

type NoteEvent = [freq: number, startSec: number, durSec: number, vel?: number];
type FxStyle = "mario_coin"|"coin_pop"|"zohan_disco"|"vice_synth"|"katana_taiko"|"jdm_turbo"|
  "mk_gong"|"pacman_waka"|"tank_cannon"|"persia_sands"|"japan_koto"|
  "craft_xp"|"stadium_horn"|"royal_brass"|"cosmic_pad"|"cartoon_boing"|
  "bubble_pop"|"gear_click"|"sleigh_bell"|"arcade_fanfare"|"wood_knock"|
  "crystal_chime"|"laser_zap"|"matrix_blip"|"radar_ping"|"crowd_roar";
type RhythmStyle = "arcade"|"disco"|"synth"|"action"|"oriental"|"royal"|"playful"|"warm";
type SoundCategory = "music"|"gameplay"|"fx"|"ui";
type SoundQuality = 1|2|3|4;

interface ThemeProfile {
  leadWave: OscillatorType; subWave: OscillatorType; fx: FxStyle;
  reverbMix: number; scale: number[]; rhythmStyle: RhythmStyle;
}

const NEG_EVENTS = new Set(["FOUL","GUTTER","MISS","SPLIT","CAMERA_FAILED","PIN_FLYOUT","BOUNCE"]);
const BIG_EVENTS = new Set(["TURKEY","QUAD","FIVE_PLUS","PERFECT","TRIPLE"]);
const EVENT_ALIASES: Record<string,string> = {
  "5PLUS":"FIVE_PLUS","FIVEPLUS":"FIVE_PLUS","CAMERAFAIL":"CAMERA_FAILED",
  "GAME_START":"GAMESTART","GAME_OVER":"GAMEOVER","TURN_CHANGE":"TURNCHANGE",
};

interface ToneOpts { wave?: OscillatorType; filter?: number; filterEnd?: number; attack?: number; release?: number; detune?: number; pan?: number; }

const PROFILES: Record<string, ThemeProfile> = {
  "mario":            { leadWave:"square",   subWave:"triangle", fx:"mario_coin",     reverbMix:0.12, rhythmStyle:"arcade",   scale:[523,659,784,1047,1319,1568,2093,2637] },
  "pacman":           { leadWave:"triangle", subWave:"square",   fx:"pacman_waka",    reverbMix:0.10, rhythmStyle:"arcade",   scale:[494,523,622,659,740,784,988,1046] },
  "zohan":            { leadWave:"sawtooth", subWave:"sine",     fx:"zohan_disco",    reverbMix:0.24, rhythmStyle:"disco",    scale:[330,349,415,440,494,523,622,659] },
  "kill-bill":        { leadWave:"sawtooth", subWave:"triangle", fx:"katana_taiko",   reverbMix:0.26, rhythmStyle:"action",   scale:[247,262,294,330,392,440,494,587] },
  "gta6":             { leadWave:"sawtooth", subWave:"sine",     fx:"vice_synth",     reverbMix:0.30, rhythmStyle:"synth",    scale:[261,329,392,523,659,784,988,1175] },
  "mortal-kombat":    { leadWave:"sawtooth", subWave:"sawtooth", fx:"mk_gong",        reverbMix:0.25, rhythmStyle:"action",   scale:[220,247,262,294,330,349,392,440] },
  "wot":              { leadWave:"square",   subWave:"sawtooth", fx:"tank_cannon",    reverbMix:0.20, rhythmStyle:"action",   scale:[196,262,330,392,440,523,659,784] },
  "military":         { leadWave:"triangle", subWave:"sine",     fx:"tank_cannon",    reverbMix:0.16, rhythmStyle:"action",   scale:[262,330,349,392,440,523,659,698] },
  "jdm":              { leadWave:"sawtooth", subWave:"sawtooth", fx:"jdm_turbo",      reverbMix:0.18, rhythmStyle:"synth",    scale:[330,440,554,659,740,880,988,1109] },
  "japan":            { leadWave:"sine",     subWave:"sine",     fx:"japan_koto",     reverbMix:0.22, rhythmStyle:"oriental", scale:[294,330,349,440,494,587,659,740] },
  "prince-of-persia": { leadWave:"sine",     subWave:"triangle", fx:"persia_sands",   reverbMix:0.24, rhythmStyle:"oriental", scale:[294,311,370,392,440,466,587,740] },
  "minecraft":        { leadWave:"sine",     subWave:"triangle", fx:"craft_xp",       reverbMix:0.16, rhythmStyle:"playful",  scale:[370,440,554,659,740,880,988,1109] },
  "football":         { leadWave:"triangle", subWave:"sine",     fx:"stadium_horn",   reverbMix:0.22, rhythmStyle:"royal",    scale:[392,523,659,784,880,1047,1175,1319] },
  "handoff":          { leadWave:"sawtooth", subWave:"triangle", fx:"stadium_horn",   reverbMix:0.18, rhythmStyle:"royal",    scale:[440,554,659,880,988,1109,1319,1480] },
  "pro-league":       { leadWave:"triangle", subWave:"sine",     fx:"stadium_horn",   reverbMix:0.20, rhythmStyle:"royal",    scale:[330,440,587,659,784,880,988,1175] },
  "kuban":            { leadWave:"triangle", subWave:"sine",     fx:"wood_knock",     reverbMix:0.18, rhythmStyle:"disco",    scale:[392,494,587,659,784,880,988,1175] },
  "russia":           { leadWave:"triangle", subWave:"sine",     fx:"wood_knock",     reverbMix:0.20, rhythmStyle:"royal",    scale:[262,330,349,392,440,494,523,659] },
  "royal-gold":       { leadWave:"triangle", subWave:"sine",     fx:"royal_brass",    reverbMix:0.26, rhythmStyle:"royal",    scale:[392,494,587,784,988,1175,1319,1568] },
  "cyber-neon":       { leadWave:"sawtooth", subWave:"sine",     fx:"laser_zap",      reverbMix:0.22, rhythmStyle:"synth",    scale:[330,392,494,659,784,988,1175,1318] },
  "neon-night":       { leadWave:"triangle", subWave:"sine",     fx:"vice_synth",     reverbMix:0.20, rhythmStyle:"disco",    scale:[294,330,440,587,740,880,988,1175] },
  "matrix-green":     { leadWave:"sawtooth", subWave:"sine",     fx:"matrix_blip",    reverbMix:0.14, rhythmStyle:"synth",    scale:[220,262,330,392,440,523,659,784] },
  "cosmic":           { leadWave:"sine",     subWave:"sine",     fx:"cosmic_pad",     reverbMix:0.28, rhythmStyle:"warm",     scale:[261,330,440,523,659,784,988,1318] },
  "avatar":           { leadWave:"sine",     subWave:"triangle", fx:"cosmic_pad",     reverbMix:0.26, rhythmStyle:"oriental", scale:[330,370,494,659,740,880,988,1175] },
  "ocean":            { leadWave:"sine",     subWave:"sine",     fx:"bubble_pop",     reverbMix:0.24, rhythmStyle:"warm",     scale:[262,330,392,494,587,659,784,988] },
  "fixies":           { leadWave:"square",   subWave:"triangle", fx:"gear_click",     reverbMix:0.12, rhythmStyle:"playful",  scale:[587,659,784,880,988,1047,1175,1318] },
  "kolobok":          { leadWave:"triangle", subWave:"sine",     fx:"wood_knock",     reverbMix:0.14, rhythmStyle:"playful",  scale:[392,440,494,523,587,659,784,880] },
  "labubu":           { leadWave:"sine",     subWave:"triangle", fx:"bubble_pop",     reverbMix:0.16, rhythmStyle:"playful",  scale:[659,784,988,1175,1318,1397,1568,1760] },
  "popit":            { leadWave:"sine",     subWave:"triangle", fx:"bubble_pop",     reverbMix:0.12, rhythmStyle:"playful",  scale:[523,587,659,698,784,880,988,1046] },
  "new-year":         { leadWave:"sine",     subWave:"triangle", fx:"sleigh_bell",    reverbMix:0.20, rhythmStyle:"royal",    scale:[523,587,659,698,784,880,988,1047] },
  "kids-pop":         { leadWave:"sine",     subWave:"triangle", fx:"cartoon_boing",  reverbMix:0.12, rhythmStyle:"playful",  scale:[523,587,659,784,880,1047,1175,1318] },
  "kids-cartoon":     { leadWave:"triangle", subWave:"sine",     fx:"cartoon_boing",  reverbMix:0.12, rhythmStyle:"playful",  scale:[587,659,740,784,880,988,1047,1175] },
  "cartoon-modern":   { leadWave:"triangle", subWave:"sine",     fx:"arcade_fanfare", reverbMix:0.14, rhythmStyle:"arcade",   scale:[440,494,587,740,880,988,1175,1318] },
  "lego-classic":     { leadWave:"square",   subWave:"triangle", fx:"mario_coin",     reverbMix:0.12, rhythmStyle:"arcade",   scale:[523,659,784,880,1047,1175,1319,1568] },
  "retro-8bit":       { leadWave:"square",   subWave:"square",   fx:"arcade_fanfare", reverbMix:0.10, rhythmStyle:"arcade",   scale:[262,294,330,392,440,523,587,659] },
  "classic-wood":     { leadWave:"triangle", subWave:"sine",     fx:"wood_knock",     reverbMix:0.16, rhythmStyle:"warm",     scale:[330,370,415,494,554,659,740,831] },
  "leather":          { leadWave:"triangle", subWave:"sine",     fx:"wood_knock",     reverbMix:0.18, rhythmStyle:"warm",     scale:[294,330,370,440,494,554,659,740] },
  "paper":            { leadWave:"sine",     subWave:"sine",     fx:"crystal_chime",  reverbMix:0.12, rhythmStyle:"warm",     scale:[523,587,659,698,784,880,988,1047] },
  "circuit":          { leadWave:"square",   subWave:"sine",     fx:"matrix_blip",    reverbMix:0.14, rhythmStyle:"synth",    scale:[440,523,659,880,1046,1318,1568,1760] },
  "mechanism":        { leadWave:"square",   subWave:"sawtooth", fx:"gear_click",     reverbMix:0.16, rhythmStyle:"action",   scale:[220,277,330,440,554,659,880,1109] },
  "modern-dark":      { leadWave:"triangle", subWave:"sine",     fx:"arcade_fanfare", reverbMix:0.15, rhythmStyle:"synth",    scale:[440,494,554,659,740,880,988,1109] },
  "minimal-light":    { leadWave:"sine",     subWave:"sine",     fx:"crystal_chime",  reverbMix:0.10, rhythmStyle:"warm",     scale:[587,659,740,880,988,1175,1318,1480] },
};

function getProfile(id: string): ThemeProfile { return PROFILES[id] || PROFILES["modern-dark"]; }

// ─── 4 уникальные музыкальные фразы по ритмическому стилю (без reverse!) ───
function makeWinVariants(p: ThemeProfile): NoteEvent[][] {
  const s = p.scale;
  switch (p.rhythmStyle) {
    case "arcade": return [
      [[s[0],0,.07,.8],[s[2],.08,.07,.85],[s[4],.16,.07,.9],[s[7],.25,.14,.95],[s[5],.41,.09,.9],[s[7],.52,.36,1]],
      [[s[2],0,.06,.8],[s[4],.07,.06,.85],[s[5],.14,.06,.9],[s[6],.21,.06,.95],[s[7],.28,.40,1]],
      [[s[4],0,.08,.85],[s[2],.09,.07,.8],[s[4],.18,.08,.9],[s[6],.28,.09,.95],[s[7],.39,.38,1]],
      [[s[0],0,.06,.8],[s[1],.07,.06,.82],[s[2],.14,.06,.85],[s[4],.21,.07,.9],[s[5],.29,.08,.95],[s[7],.38,.40,1]],
    ];
    case "disco": return [
      [[s[0],0,.08,.85],[s[1],.09,.07,.85],[s[2],.17,.09,.9],[s[4],.28,.08,.92],[s[6],.38,.10,.96],[s[7],.50,.42,1]],
      [[s[2],0,.07,.85],[s[4],.08,.07,.9],[s[6],.16,.09,.95],[s[4],.27,.07,.88],[s[7],.36,.44,1]],
      [[s[0],0,.09,.85],[s[2],.11,.08,.9],[s[3],.20,.08,.92],[s[5],.30,.09,.95],[s[7],.41,.44,1]],
      [[s[4],0,.07,.88],[s[5],.08,.07,.9],[s[6],.16,.08,.94],[s[7],.26,.14,.98],[s[6],.42,.08,.9],[s[7],.52,.42,1]],
    ];
    case "action": return [
      [[s[0],0,.09,.9],[s[0],.11,.08,.88],[s[3],.21,.10,.95],[s[4],.33,.11,.96],[s[7],.46,.44,1]],
      [[s[0],0,.08,.9],[s[2],.09,.08,.9],[s[4],.18,.09,.95],[s[3],.29,.08,.9],[s[7],.39,.46,1]],
      [[s[1],0,.08,.88],[s[3],.10,.08,.92],[s[5],.20,.10,.96],[s[7],.32,.46,1]],
      [[s[0],0,.07,.9],[s[3],.08,.07,.92],[s[4],.16,.07,.94],[s[5],.24,.08,.96],[s[7],.34,.46,1]],
    ];
    case "oriental": return [
      [[s[0],0,.09,.82],[s[1],.10,.08,.85],[s[3],.19,.10,.9],[s[4],.31,.11,.94],[s[6],.44,.12,.96],[s[7],.58,.44,1]],
      [[s[2],0,.08,.84],[s[3],.09,.08,.88],[s[5],.19,.10,.92],[s[6],.31,.11,.96],[s[7],.44,.44,1]],
      [[s[0],0,.08,.82],[s[2],.10,.08,.86],[s[4],.20,.09,.9],[s[5],.31,.10,.94],[s[7],.43,.45,1]],
      [[s[3],0,.08,.85],[s[4],.09,.08,.88],[s[6],.19,.10,.94],[s[5],.31,.08,.9],[s[7],.41,.46,1]],
    ];
    case "royal": return [
      [[s[0],0,.10,.85],[s[2],.12,.09,.88],[s[4],.23,.11,.92],[s[5],.36,.10,.95],[s[7],.48,.48,1]],
      [[s[1],0,.09,.84],[s[3],.11,.09,.88],[s[5],.22,.10,.92],[s[7],.34,.48,1]],
      [[s[0],0,.08,.82],[s[4],.10,.09,.90],[s[6],.21,.10,.94],[s[7],.33,.50,1]],
      [[s[2],0,.09,.85],[s[4],.10,.08,.88],[s[5],.20,.10,.92],[s[7],.32,.12,.96],[s[6],.46,.08,.90],[s[7],.56,.48,1]],
    ];
    case "playful": return [
      [[s[0],0,.07,.80],[s[2],.08,.07,.84],[s[4],.16,.08,.90],[s[6],.26,.07,.94],[s[7],.35,.38,1]],
      [[s[1],0,.08,.82],[s[3],.09,.07,.86],[s[5],.18,.08,.92],[s[7],.28,.40,1]],
      [[s[0],0,.06,.78],[s[2],.07,.06,.82],[s[4],.14,.07,.88],[s[5],.22,.08,.92],[s[7],.32,.42,1]],
      [[s[3],0,.07,.82],[s[5],.08,.07,.86],[s[6],.16,.08,.90],[s[7],.26,.10,.95],[s[5],.38,.07,.88],[s[7],.47,.40,1]],
    ];
    default: return [
      [[s[0],0,.09,.80],[s[2],.10,.09,.85],[s[4],.21,.11,.92],[s[5],.34,.11,.96],[s[7],.47,.44,1]],
      [[s[1],0,.08,.80],[s[3],.09,.09,.86],[s[5],.20,.10,.92],[s[7],.32,.44,1]],
      [[s[2],0,.08,.82],[s[4],.10,.08,.88],[s[6],.20,.10,.94],[s[7],.32,.44,1]],
      [[s[0],0,.08,.82],[s[4],.10,.09,.90],[s[5],.21,.09,.94],[s[6],.32,.10,.96],[s[7],.44,.44,1]],
    ];
  }
}
function makeSpareVariants(s: number[]): NoteEvent[][] {
  return [
    [[s[1],0,.10,.78],[s[3],.11,.10,.86],[s[5],.23,.34,.94]],
    [[s[0],0,.09,.78],[s[2],.10,.10,.85],[s[4],.22,.34,.92]],
    [[s[2],0,.09,.80],[s[4],.10,.10,.88],[s[6],.22,.34,.94]],
    [[s[1],0,.08,.78],[s[4],.10,.10,.86],[s[6],.22,.34,.94]],
  ];
}
function makeNegativeVariants(s: number[]): NoteEvent[][] {
  return [
    [[s[5],0,.13,.84],[s[3],.14,.14,.76],[s[1],.30,.16,.72],[s[0],.48,.38,.78]],
    [[s[4],0,.12,.82],[s[2],.13,.13,.75],[s[1],.28,.15,.70],[s[0],.45,.38,.76]],
    [[s[6],0,.11,.84],[s[4],.12,.12,.76],[s[2],.26,.15,.72],[s[0],.43,.40,.78]],
    [[s[3],0,.13,.82],[s[2],.14,.13,.76],[s[1],.29,.15,.72],[s[0],.46,.38,.76]],
  ];
}
function makeWelcome(p: ThemeProfile): NoteEvent[] {
  const s = p.scale;
  return [
    [s[0],0.00,0.16,0.75],[s[2],0.18,0.16,0.80],[s[4],0.36,0.18,0.88],[s[5],0.56,0.20,0.92],[s[7],0.78,0.44,0.98],
    [s[6],1.28,0.16,0.84],[s[5],1.46,0.16,0.82],[s[4],1.64,0.18,0.86],[s[2],1.84,0.22,0.80],
    [s[1],2.14,0.16,0.82],[s[3],2.32,0.16,0.86],[s[5],2.50,0.18,0.92],[s[6],2.70,0.20,0.95],[s[7],2.92,0.58,1.00],
  ];
}
function makeGameOver(s: number[]): NoteEvent[] {
  return [
    [s[0],0.00,0.20,0.76],[s[2],0.22,0.20,0.80],[s[4],0.44,0.22,0.84],
    [s[5],0.68,0.22,0.86],[s[6],0.92,0.24,0.90],[s[7],1.18,0.62,0.96],
  ];
}

// ═══════════════════════════════════════════════════════════════
class TVSoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private dryGain: GainNode | null = null;
  private wetGain: GainNode | null = null;
  private reverbSend: GainNode | null = null;
  private convolver: ConvolverNode | null = null;
  private compressor: DynamicsCompressorNode | null = null;
  private saturator: WaveShaperNode | null = null;
  private lowShelf: BiquadFilterNode | null = null;
  private highShelf: BiquadFilterNode | null = null;
  private limiter: DynamicsCompressorNode | null = null;
  private catNodes: Record<SoundCategory, GainNode> | null = null;
  private enabled = true;
  private _volume = 0.58;
  private _theme = "modern-dark";
  private _quality: SoundQuality = 3;
  private _reverb = 0.48;
  private unlocked = false;
  private lastVarByKey: Record<string, number> = {};
  private lastEventAt: Record<string, number> = {};
  private cooldownMs = 45;
  private activeSources = new Set<AudioScheduledSourceNode>();
  private pendingTimers = new Set<ReturnType<typeof setTimeout>>();
  private catVolumes: Record<SoundCategory, number> = { music: 0.80, gameplay: 1.0, fx: 0.90, ui: 0.68 };

  // ─── Init: жёсткая шина без bypass ───
  init(): AudioContext | null {
    if (this.ctx) return this.ctx;
    try {
      const AC = (window as any).AudioContext || (window as any).webkitAudioContext;
      this.ctx = new AC();
    } catch { return null; }
    try {
      // Звук на ТВ по умолчанию всегда включён при старте (управляется из админки laneAudio.muted)
      this.enabled = true;
      const q = Number(localStorage.getItem("tv_sound_quality"));
      if (q >= 1 && q <= 4) this._quality = q as SoundQuality;
      const vol = localStorage.getItem("tv_sound_volume");
      if (vol !== null && Number.isFinite(Number(vol))) this._volume = Math.max(0, Math.min(1, Number(vol)));
      const rv = localStorage.getItem("tv_sound_reverb");
      if (rv !== null && Number.isFinite(Number(rv))) this._reverb = Math.max(0, Math.min(1, Number(rv)));
      for (const c of ["music", "gameplay", "fx", "ui"] as SoundCategory[]) {
        const cv = localStorage.getItem(`tv_sound_${c}_volume`);
        if (cv !== null && Number.isFinite(Number(cv))) this.catVolumes[c] = Math.max(0, Math.min(1, Number(cv)));
      }
    } catch {}

    if (!this.ctx) return null;
    try {
      this.compressor = this.ctx.createDynamicsCompressor();
      this.compressor.threshold.value = -18;
      this.compressor.knee.value = 12;
      this.compressor.ratio.value = 3.2;
      this.compressor.attack.value = 0.004;
      this.compressor.release.value = 0.20;

      this.dryGain = this.ctx.createGain();
      this.dryGain.gain.value = 0.88;

      this.convolver = this.ctx.createConvolver();
      this.convolver.buffer = this.makeImpulse(1.65, 2.3);
      this.reverbSend = this.ctx.createGain();
      this.reverbSend.gain.value = 0.28;
      this.wetGain = this.ctx.createGain();
      this.wetGain.gain.value = this._reverb;

      this.master = this.ctx.createGain();
      this.master.gain.value = this.enabled ? this._volume : 0;

      this.limiter = this.ctx.createDynamicsCompressor();
      this.limiter.threshold.value = -6;
      this.limiter.knee.value = 4;
      this.limiter.ratio.value = 10;
      this.limiter.attack.value = 0.001;
      this.limiter.release.value = 0.10;

      // Category buses → compressor
      this.catNodes = { music: this.ctx.createGain(), gameplay: this.ctx.createGain(), fx: this.ctx.createGain(), ui: this.ctx.createGain() };
      for (const [key, node] of Object.entries(this.catNodes) as [SoundCategory, GainNode][]) {
        node.gain.value = this.catVolumes[key];
        node.connect(this.compressor);
      }

      // Студийный блок сатурации и EQ (активируется в Q4 Ultra)
      this.saturator = this.ctx.createWaveShaper();
      this.saturator.curve = this.makeWarmCurve(0.18);
      this.saturator.oversample = "2x";

      this.lowShelf = this.ctx.createBiquadFilter();
      this.lowShelf.type = "lowshelf";
      this.lowShelf.frequency.value = 120;
      this.lowShelf.gain.value = this._quality === 4 ? 3.5 : 0;

      this.highShelf = this.ctx.createBiquadFilter();
      this.highShelf.type = "highshelf";
      this.highShelf.frequency.value = 4600;
      this.highShelf.gain.value = this._quality === 4 ? 2.8 : 0;

      // Chain: compressor → dry → saturator → lowShelf → highShelf → master → limiter → destination
      //        compressor → reverbSend → convolver → wetGain → master
      this.compressor.connect(this.dryGain);
      this.dryGain.connect(this.saturator);
      this.saturator.connect(this.lowShelf);
      this.lowShelf.connect(this.highShelf);
      this.highShelf.connect(this.master);

      this.compressor.connect(this.reverbSend);
      this.reverbSend.connect(this.convolver);
      this.convolver.connect(this.wetGain);
      this.wetGain.connect(this.master);
      this.master.connect(this.limiter);
      this.limiter.connect(this.ctx.destination);
    } catch { /* silent fail */ }
    return this.ctx;
  }

  private makeWarmCurve(amount = 0.18): Float32Array {
    const n = 2048;
    const curve = new Float32Array(n);
    const k = amount * 12;
    for (let i = 0; i < n; i++) {
      const x = (i * 2) / n - 1;
      curve[i] = k > 0 ? ((1 + k) * x) / (1 + k * Math.abs(x)) : x;
    }
    return curve;
  }

  private makeImpulse(seconds: number, decay: number): AudioBuffer {
    const ctx = this.ctx!;
    const len = Math.max(1, Math.floor(ctx.sampleRate * seconds));
    const buf = ctx.createBuffer(2, len, ctx.sampleRate);
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, decay);
    }
    return buf;
  }

  async unlock(): Promise<boolean> {
    const ctx = this.init(); if (!ctx) return false;
    try {
      if (ctx.state === "suspended") await ctx.resume();
      this.unlocked = ctx.state === "running";
      return this.unlocked;
    } catch { return false; }
  }

  registerTheme(id: string, profile: Partial<ThemeProfile>) {
    if (!id || !profile) return;
    const base = PROFILES["modern-dark"];
    PROFILES[id] = {
      leadWave: profile.leadWave || base.leadWave,
      subWave: profile.subWave || base.subWave,
      fx: (profile.fx as FxStyle) || base.fx,
      reverbMix: typeof profile.reverbMix === "number" ? profile.reverbMix : base.reverbMix,
      rhythmStyle: profile.rhythmStyle || base.rhythmStyle,
      scale: Array.isArray(profile.scale) && profile.scale.length >= 8 ? profile.scale : base.scale,
    };
  }

  setTheme(id?: string) {
    if (!id) return; this._theme = id;
    if (this.ctx && this.wetGain) {
      const p = getProfile(id);
      const mult = this._quality === 4 ? 1.45 : 1.0;
      const wet = this._quality < 3 ? 0 : Math.min(0.65, p.reverbMix * mult * (this._reverb / 0.48));
      try { this.wetGain.gain.setTargetAtTime(wet, this.ctx.currentTime, 0.05); } catch {}
    }
    if (this.ctx && this.lowShelf && this.highShelf) {
      try {
        this.lowShelf.gain.setTargetAtTime(this._quality === 4 ? 3.5 : 0, this.ctx.currentTime, 0.05);
        this.highShelf.gain.setTargetAtTime(this._quality === 4 ? 2.8 : 0, this.ctx.currentTime, 0.05);
      } catch {}
    }
  }
  get currentTheme() { return this._theme; }
  get isEnabled() { return this.enabled; }
  setEnabled(v: boolean) {
    this.enabled = v;
    try { localStorage.setItem("tv_sound_muted", v ? "0" : "1"); } catch {}
    if (this.ctx && this.master) {
      try { this.master.gain.setTargetAtTime(v ? this._volume : 0, this.ctx.currentTime, 0.015); } catch {}
    }
  }
  get volume() { return this._volume; }
  toggle(): boolean { this.setEnabled(!this.enabled); return this.enabled; }
  setVolume(v: number) {
    this._volume = Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0.58));
    try { localStorage.setItem("tv_sound_volume", String(this._volume)); } catch {}
    if (this.ctx && this.master) {
      try { this.master.gain.setTargetAtTime(this.enabled ? this._volume : 0, this.ctx.currentTime, 0.015); } catch {}
    }
  }
  setCategoryVolume(cat: SoundCategory, v: number) {
    const val = Math.max(0, Math.min(1, Number.isFinite(v) ? v : 1));
    this.catVolumes[cat] = val;
    try { localStorage.setItem(`tv_sound_${cat}_volume`, String(val)); } catch {}
    if (this.ctx && this.catNodes?.[cat]) {
      try { this.catNodes[cat].gain.setTargetAtTime(val, this.ctx.currentTime, 0.02); } catch {}
    }
  }
  getCategoryVolume(cat: SoundCategory): number { return this.catVolumes[cat] ?? 1; }
  setReverb(v: number) {
    this._reverb = Math.max(0, Math.min(1, Number.isFinite(v) ? v : 0.48));
    try { localStorage.setItem("tv_sound_reverb", String(this._reverb)); } catch {}
    this.setTheme(this._theme);
  }
  get quality() { return this._quality; }
  setQuality(q: number) {
    this._quality = Math.max(1, Math.min(4, Math.round(Number(q) || 3))) as SoundQuality;
    try { localStorage.setItem("tv_sound_quality", String(this._quality)); } catch {}
    this.setTheme(this._theme);
  }

  // ─── ensure: возвращает ctx ТОЛЬКО если running, иначе null ───
  private ensure(): AudioContext | null {
    if (!this.enabled) return null;
    const ctx = this.init(); if (!ctx) return null;
    if (ctx.state === "suspended") {
      try { ctx.resume().catch(() => {}); } catch {}
    }
    return ctx;
  }

  // ─── dest: ВСЕГДА через category bus, никогда напрямую на ctx.destination ───
  private dest(cat: SoundCategory): AudioNode | null {
    if (this.catNodes && this.catNodes[cat]) return this.catNodes[cat];
    if (this.compressor) return this.compressor;
    return this.master;
  }

  // ─── tone: универсальный синтезатор с поддержкой Q1-Q4 и opts ───
  private tone(freq: number, whenOffset: number, dur: number, vel: number, cat: SoundCategory, opts?: ToneOpts) {
    const ctx = this.ensure(); if (!ctx || freq <= 0) return;
    const now = ctx.currentTime + whenOffset;
    const d = this.dest(cat); if (!d) return;
    const wave = opts?.wave || "sine";
    const v = Math.max(0.001, vel);

    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = wave;
    osc.frequency.setValueAtTime(Math.max(30, freq), now);
    if (opts?.detune) osc.detune.value = opts.detune;

    // Filter envelope
    let filter: BiquadFilterNode | null = null;
    if (opts?.filter || opts?.filterEnd) {
      filter = ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.Q.value = 1.5;
      const fStart = opts.filter || opts.filterEnd || 5000;
      const fEnd = opts.filterEnd || fStart;
      filter.frequency.setValueAtTime(fStart, now);
      if (fEnd !== fStart) filter.frequency.exponentialRampToValueAtTime(Math.max(30, fEnd), now + dur);
      osc.connect(filter);
      filter.connect(g);
    } else {
      osc.connect(g);
    }

    const atk = opts?.attack ?? 0.012;
    const rel = opts?.release ?? dur;
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(v * 0.24, now + Math.min(atk, dur * 0.3));
    g.gain.exponentialRampToValueAtTime(0.0001, now + Math.max(rel, dur));

    // Pan (Q4 ultra stereo)
    if (opts?.pan !== undefined && ctx.createStereoPanner) {
      const pan = ctx.createStereoPanner();
      pan.pan.value = Math.max(-1, Math.min(1, opts.pan));
      g.connect(pan);
      pan.connect(d);
    } else {
      g.connect(d);
    }

    osc.start(now);
    osc.stop(now + dur + 0.03);
    this.activeSources.add(osc);
    osc.onended = () => this.activeSources.delete(osc);
  }

  // ─── noise: фильтрованный шум через шину ───
  private noise(whenOffset: number, dur: number, vel: number, cat: SoundCategory, f1: number, f2: number, filterType: BiquadFilterType = "bandpass") {
    const ctx = this.ensure(); if (!ctx || this._quality === 1) return;
    const now = ctx.currentTime + whenOffset;
    const d = this.dest(cat); if (!d) return;

    // Inline white noise buffer
    const len = Math.max(1, Math.floor(ctx.sampleRate * dur));
    const buf = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;

    const src = ctx.createBufferSource(); src.buffer = buf;
    const flt = ctx.createBiquadFilter(); flt.type = filterType; flt.Q.value = 1.2;
    flt.frequency.setValueAtTime(Math.max(30, f1), now);
    flt.frequency.exponentialRampToValueAtTime(Math.max(30, f2), now + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(Math.max(0.001, vel * 0.2), now + 0.01);
    g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
    src.connect(flt); flt.connect(g); g.connect(d);
    src.start(now); src.stop(now + dur + 0.02);
    this.activeSources.add(src);
    src.onended = () => this.activeSources.delete(src);
  }

  // ─── Тематические FX в тональности темы ───
  private fx(profile: ThemeProfile, style: FxStyle) {
    const ctx = this.ensure(); if (!ctx) return;
    const t = 0; // offset from now
    const s = profile.scale;
    const root = s[0] || 440;
    const fifth = s[4] || root * 1.5;
    const high = s[7] || root * 2;

    switch (style) {
      case "mario_coin": case "coin_pop":
        this.tone(fifth, t, 0.08, 0.35, "fx", { wave: "square", filter: 6000 });
        this.tone(high, t + 0.08, 0.28, 0.40, "fx", { wave: "square", filter: 7500 });
        break;
      case "zohan_disco": case "vice_synth":
        this.tone(root, t, 0.15, 0.30, "fx", { wave: "sawtooth", filterEnd: 800 });
        this.tone(fifth, t + 0.15, 0.22, 0.35, "fx", { wave: "sawtooth", filterEnd: 1200 });
        break;
      case "katana_taiko":
        this.tone(root * 0.5, t, 0.25, 0.50, "fx", { wave: "triangle", filterEnd: 150 });
        this.noise(t, 0.18, 0.35, "fx", 250, 80, "lowpass");
        break;
      case "jdm_turbo":
        this.tone(root * 0.8, t, 0.35, 0.30, "fx", { wave: "sawtooth", filterEnd: 2400 });
        this.noise(t, 0.35, 0.25, "fx", 800, 2200, "bandpass");
        break;
      case "mk_gong":
        this.tone(root, t, 0.80, 0.45, "fx", { wave: "sine" });
        this.tone(root * 1.498, t, 0.75, 0.30, "fx", { wave: "triangle" });
        break;
      case "pacman_waka":
        this.tone(root * 0.9, t, 0.06, 0.30, "fx", { wave: "triangle" });
        this.tone(root * 1.3, t + 0.07, 0.06, 0.30, "fx", { wave: "triangle" });
        this.tone(root * 0.9, t + 0.14, 0.06, 0.30, "fx", { wave: "triangle" });
        break;
      case "tank_cannon":
        this.tone(root * 0.4, t, 0.40, 0.55, "fx", { wave: "sawtooth", filterEnd: 120 });
        this.noise(t, 0.45, 0.45, "fx", 300, 60, "lowpass");
        break;
      case "persia_sands": case "japan_koto":
        this.tone(root, t, 0.12, 0.32, "fx", { wave: "sine" });
        this.tone(fifth, t + 0.10, 0.14, 0.32, "fx", { wave: "sine" });
        this.tone(high, t + 0.22, 0.30, 0.35, "fx", { wave: "sine" });
        break;
      case "craft_xp":
        this.tone(fifth, t, 0.05, 0.28, "fx", { wave: "sine" });
        this.tone(high, t + 0.06, 0.12, 0.32, "fx", { wave: "sine" });
        break;
      case "stadium_horn": case "royal_brass":
        this.tone(root, t, 0.25, 0.38, "fx", { wave: "sawtooth", filter: 2800 });
        this.tone(fifth, t, 0.25, 0.35, "fx", { wave: "sawtooth", filter: 2800 });
        break;
      case "cosmic_pad":
        this.tone(root, t, 0.60, 0.25, "fx", { wave: "sine", attack: 0.15, release: 0.25 });
        this.tone(high, t, 0.60, 0.20, "fx", { wave: "sine", attack: 0.20, release: 0.25 });
        break;
      case "cartoon_boing":
        this.tone(root * 0.8, t, 0.32, 0.35, "fx", { wave: "sine", detune: 0 });
        // Boing effect via frequency sweep through tone()
        { const ctx2 = this.ensure(); if (ctx2) {
          const now2 = ctx2.currentTime + t;
          const osc = ctx2.createOscillator(); const g = ctx2.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(root * 0.8, now2);
          osc.frequency.exponentialRampToValueAtTime(high * 1.2, now2 + 0.18);
          osc.frequency.exponentialRampToValueAtTime(root, now2 + 0.32);
          g.gain.setValueAtTime(0.35, now2);
          g.gain.exponentialRampToValueAtTime(0.001, now2 + 0.32);
          osc.connect(g); const fxDest = this.dest("fx"); if (fxDest) g.connect(fxDest); // Через шину, НЕ ctx.destination!
          osc.start(now2); osc.stop(now2 + 0.35);
          this.activeSources.add(osc); osc.onended = () => this.activeSources.delete(osc);
        }}
        break;
      case "bubble_pop":
        this.tone(high * 1.1, t, 0.06, 0.32, "fx", { wave: "sine" });
        this.tone(high * 1.5, t + 0.05, 0.10, 0.30, "fx", { wave: "sine" });
        break;
      case "gear_click":
        this.noise(t, 0.04, 0.25, "fx", 2200, 1200, "bandpass");
        break;
      case "sleigh_bell":
        for (let i = 0; i < 4; i++) this.tone(high * (1 + i * 0.15), t + i * 0.05, 0.12, 0.20, "fx", { wave: "sine" });
        break;
      case "arcade_fanfare":
        this.tone(root, t, 0.09, 0.35, "fx", { wave: "square" });
        this.tone(fifth, t + 0.10, 0.09, 0.35, "fx", { wave: "square" });
        this.tone(high, t + 0.20, 0.25, 0.40, "fx", { wave: "square" });
        break;
      case "wood_knock":
        this.tone(root * 1.2, t, 0.06, 0.35, "fx", { wave: "triangle", filterEnd: 300 });
        break;
      case "crystal_chime":
        this.tone(high, t, 0.40, 0.25, "fx", { wave: "sine" });
        this.tone(high * 1.5, t + 0.05, 0.50, 0.20, "fx", { wave: "sine" });
        break;
      case "laser_zap":
        { const ctx3 = this.ensure(); if (ctx3) {
          const now3 = ctx3.currentTime + t;
          const osc = ctx3.createOscillator(); const g = ctx3.createGain();
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(high * 1.5, now3);
          osc.frequency.exponentialRampToValueAtTime(root * 0.5, now3 + 0.20);
          g.gain.setValueAtTime(0.30, now3);
          g.gain.exponentialRampToValueAtTime(0.001, now3 + 0.20);
          osc.connect(g); const fxDest = this.dest("fx"); if (fxDest) g.connect(fxDest); // Через шину!
          osc.start(now3); osc.stop(now3 + 0.22);
          this.activeSources.add(osc); osc.onended = () => this.activeSources.delete(osc);
        }}
        break;
      case "matrix_blip":
        this.tone(root * 2, t, 0.05, 0.25, "fx", { wave: "square" });
        this.tone(root * 3, t + 0.06, 0.05, 0.25, "fx", { wave: "square" });
        break;
      case "radar_ping":
        this.tone(fifth * 2, t, 0.45, 0.28, "fx", { wave: "sine" });
        break;
      case "crowd_roar": default:
        this.noise(t, 0.45, 0.22, "fx", 500, 300, "bandpass");
        break;
    }
  }

  // ─── playNotes: многослойный синтез с Q1-Q4 ───
  private playNotes(notes: NoteEvent[], profile: ThemeProfile, cat: SoundCategory) {
    const ctx = this.ensure(); if (!ctx) return;
    const q = this._quality;
    const now = ctx.currentTime;

    for (let idx = 0; idx < notes.length; idx++) {
      const [freq, delay, dur, vel] = notes[idx];
      if (freq <= 0) continue;
      const v = vel ?? 1.0;
      const isLast = idx === notes.length - 1;

      // Q1: чистый square/triangle без реверба
      if (q === 1) {
        this.tone(freq, delay, dur * 0.78, v * 0.65, cat, { wave: profile.leadWave === "sine" ? "triangle" : "square", filter: 4000 });
        continue;
      }

      // Main voice
      this.tone(freq, delay, dur, v, cat, { wave: profile.leadWave });

      // Q2+: sub-bass
      if (q >= 2 && idx % 2 === 0) {
        this.tone(freq / 2, delay, dur * 1.2, v * 0.5, cat, { wave: profile.subWave, filterEnd: freq * 0.8 });
      }

      // Q3: octave harmonic
      if (q >= 3) {
        this.tone(freq * 2, delay + 0.005, dur * 0.8, v * 0.18, cat, { wave: "sine" });
      }

      // Q4 ULTRA: 8-слойная студийная аранжировка
      if (q === 4) {
        const lfoShift = Math.sin(idx * 1.7 + delay * 9.5) * 4.5;
        this.tone(freq, delay + 0.003, dur * 1.08, v * 0.36, cat, { wave: profile.leadWave, detune: -8 + lfoShift, pan: -0.72 });
        this.tone(freq, delay + 0.006, dur * 1.08, v * 0.36, cat, { wave: profile.leadWave, detune: 8 - lfoShift, pan: 0.72 });

        if (idx === 0 || isLast || idx % 2 === 0) {
          this.tone(freq * 1.498, delay + 0.01, dur * 1.25, v * 0.22, cat, {
            wave: "triangle", filter: 3400, attack: 0.025, pan: -0.45
          });
        }
        if (isLast || (notes.length >= 4 && idx === notes.length - 2)) {
          this.tone(freq * 1.2599, delay + 0.015, dur * 1.35, v * 0.20, cat, {
            wave: "sine", filter: 4200, attack: 0.03, pan: 0.45
          });
        }

        this.tone(freq, delay + 0.110, dur * 0.65, v * 0.16, cat, { wave: "sine", filter: 5500, pan: -0.78 });
        this.tone(freq, delay + 0.210, dur * 0.55, v * 0.09, cat, { wave: "sine", filter: 3800, pan: 0.78 });

        if (isLast || idx >= notes.length - 3) {
          this.tone(freq * 2, delay, dur * 1.38, v * 0.16, cat, { wave: "sine", filterEnd: freq * 0.6, attack: 0.02 });
        }

        this.playUltraPercussion(profile, delay, idx, isLast, v);
      }
    }
  }

  private playUltraPercussion(profile: ThemeProfile, delay: number, idx: number, isLast: boolean, vel: number) {
    const style = profile.rhythmStyle;
    const root = profile.scale[0] || 261;
    if (style === "disco" || style === "synth") {
      if (idx % 2 === 0) {
        this.tone(135, delay, 0.11, vel * 0.42, "fx", { wave: "sine", filterEnd: 46, attack: 0.004 });
      } else {
        this.noise(delay, 0.075, vel * 0.24, "fx", 1800, 900, "bandpass");
      }
      if (isLast) {
        this.noise(delay, 0.34, vel * 0.28, "fx", 5200, 2400, "highpass");
      }
    } else if (style === "action" || style === "royal") {
      if (idx === 0 || isLast) {
        this.tone(Math.max(65, root * 0.35), delay, isLast ? 0.38 : 0.18, vel * 0.48, "fx", {
          wave: "triangle", filterEnd: 95, attack: 0.005
        });
      }
      if (isLast) {
        this.noise(delay, 0.42, vel * 0.30, "fx", 4800, 1800, "highpass");
      }
    } else if (style === "arcade" || style === "playful") {
      this.noise(delay, 0.032, vel * 0.16, "fx", 6500, 3200, "highpass");
      if (isLast) {
        this.tone(root * 4, delay, 0.14, vel * 0.20, "fx", { wave: "triangle", attack: 0.004 });
      }
    } else {
      this.noise(delay, 0.045, vel * 0.14, "fx", 4200, 2200, "bandpass");
      if (isLast) {
        this.tone((profile.scale[7] || 1047) * 1.5, delay + 0.02, 0.45, vel * 0.16, "fx", { wave: "sine", attack: 0.01 });
      }
    }
  }

  // ─── patternsFor: выбор пула нот по типу события ───
  private patternsFor(type: string, profile: ThemeProfile): NoteEvent[][] {
    if (NEG_EVENTS.has(type)) return makeNegativeVariants(profile.scale);
    if (type === "SPARE") return makeSpareVariants(profile.scale);
    if (type === "WELCOME" || type === "GAMESTART") return [makeWelcome(profile)];
    if (type === "GAMEOVER") return [makeGameOver(profile.scale)];
    return makeWinVariants(profile);
  }

  // ─── Public API ───
  event(typeInput: string, variantIndex?: number, themeId?: string) {
    const type = EVENT_ALIASES[typeInput.toUpperCase()] || typeInput.toUpperCase();
    if (themeId) this.setTheme(themeId);
    const profile = getProfile(this._theme);
    const now = performance.now();
    const last = this.lastEventAt[type] || 0;
    if (now - last < this.cooldownMs && !BIG_EVENTS.has(type)) return;
    this.lastEventAt[type] = now;

    const patterns = this.patternsFor(type, profile);
    const varKey = `${this._theme}:${type}`;
    const prevVar = this.lastVarByKey[varKey] ?? -1;
    let chosenIdx: number;
    if (typeof variantIndex === "number" && variantIndex >= 0 && variantIndex < patterns.length) {
      chosenIdx = variantIndex;
    } else if (patterns.length <= 1) {
      chosenIdx = 0;
    } else {
      chosenIdx = Math.floor(Math.random() * patterns.length);
      if (chosenIdx === prevVar) chosenIdx = (chosenIdx + 1) % patterns.length;
    }
    this.lastVarByKey[varKey] = chosenIdx;

    const notes = patterns[chosenIdx] || patterns[0];
    const cat: SoundCategory = NEG_EVENTS.has(type) ? "gameplay" : BIG_EVENTS.has(type) ? "music" : "gameplay";
    this.playNotes(notes, profile, cat);

    // Тематический FX для ярких событий
    if (["STRIKE","SPARE","DOUBLE","TRIPLE","TURKEY","QUAD","FIVE_PLUS","PERFECT","WELCOME","GAMEOVER"].includes(type)) {
      const timer = setTimeout(() => {
        this.fx(profile, profile.fx);
        this.pendingTimers.delete(timer);
      }, 40);
      this.pendingTimers.add(timer);
    }
  }

  welcome(themeId?: string) { this.event("WELCOME", undefined, themeId); }
  gameStart(themeId?: string) { this.event("GAMESTART", undefined, themeId); }
  gameOver(themeId?: string) { this.event("GAMEOVER", undefined, themeId); }

  playUi(type = "BUTTON") {
    const profile = getProfile(this._theme);
    if (type === "BUTTON") this.tone(profile.scale[4] || 659, 0, 0.045, 0.22, "ui", { wave: "triangle" });
    else if (type === "BACK" || type === "CLOSE") this.tone(profile.scale[2] || 523, 0, 0.055, 0.22, "ui", { wave: "triangle" });
    else this.tone(profile.scale[5] || 784, 0, 0.06, 0.24, "ui", { wave: "triangle" });
  }

  stopAll() {
    for (const t of this.pendingTimers) clearTimeout(t);
    this.pendingTimers.clear();
    for (const src of this.activeSources) { try { src.stop(); src.disconnect(); } catch {} }
    this.activeSources.clear();
  }

  // Compatibility stubs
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
  ballRoll(durationSec = 1.1) {
    const dur = Math.max(0.25, Math.min(3.5, Number(durationSec) || 1.1));
    this.noise(0, dur, 0.28, "gameplay", 210, 125, "lowpass");
    this.tone(88, 0, dur, 0.22, "gameplay", { wave: "triangle", filterEnd: 110 });
  }
  pinAction(pinsDown = 10) {
    const count = Math.max(1, Math.min(5, Math.ceil((Number(pinsDown) || 1) / 2)));
    const s = getProfile(this._theme).scale;
    this.noise(0, 0.16, 0.42, "gameplay", 1500, 420, "bandpass");
    for (let i = 0; i < count; i++) {
      const pan = ((i % 2 === 0 ? -1 : 1) * (0.2 + i * 0.15));
      this.tone((s[3 + (i % 4)] || 784) * 1.15, i * 0.042, 0.075, 0.34, "gameplay", { wave: "triangle", pan });
    }
  }
  countdown() {
    const s = getProfile(this._theme).scale;
    [0, 1, 2].forEach(i => this.tone(s[2] || 523, i * 0.52, 0.14, 0.48, "ui", { wave: "triangle" }));
    this.tone(s[7] || 1047, 1.56, 0.32, 0.65, "ui", { wave: "triangle" });
  }
  turnChange(themeId?: string) {
    if (themeId) this.setTheme(themeId);
    const s = getProfile(this._theme).scale;
    this.tone(s[2] || 587, 0, 0.08, 0.32, "ui", { wave: "triangle" });
    this.tone(s[4] || 880, 0.08, 0.13, 0.36, "ui", { wave: "triangle" });
  }
  tvMessage(kind = "info") {
    const s = getProfile(this._theme).scale;
    if (kind === "urgent" || kind === "warning") {
      [s[5], s[3], s[5], s[7]].forEach((f, i) => this.tone(f || 880, i * 0.12, 0.13, 0.48, "ui", { wave: "sawtooth", filter: 3200 }));
    } else if (kind === "celebrate") {
      [s[0], s[2], s[4], s[5], s[7]].forEach((f, i) => this.tone(f || 659, i * 0.10, 0.18, 0.50, "ui", { wave: "triangle" }));
    } else {
      this.tone(s[2] || 587, 0, 0.10, 0.36, "ui", { wave: "triangle" });
      this.tone(s[4] || 880, 0.10, 0.17, 0.42, "ui", { wave: "triangle" });
    }
  }
  button() { this.playUi("BUTTON"); }
}

export const tvSounds = new TVSoundEngine();
export default tvSounds;
