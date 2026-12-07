export interface ThemeBoardConfig {
  bg: string; headerBg: string; accent: string; accentText: string; accentGlow: string;
  cardBg: string; cardBorder: string; textPrimary: string; textSecondary: string;
  tableHeaderBg: string; tableRowHover: string; tableRowActive: string;
  timerBg: string; timerBorder: string; timerText: string;
  tickerBg: string; tickerText: string; glowColor: string;
  fontFamily?: string; fxClass?: string; customCss?: string;
}
export interface ThemeIdleConfig {
  bgClass: string; textClass: string; ballClass: string; emoji: string;
  phase2?: string; cta?: string;
}
export interface ThemeStandbyAccent {
  color: string; rgb: string; second: string; gradient: string;
}
export interface ThemePostGameConfig {
  bg: string; trophy: string; title: string; titleClass: string;
  subtitle?: string;
  winnerBadge?: string;
}
export interface ThemeBannerConfig {
  border?: string; glow?: string;
  anim?: "spark" | "float" | "shake" | "pulse" | "disco";
  badge?: string;
  bannerStyle?: { bg?: string; border?: string; text?: string; font?: string }; accentColor?: string; accentSecondary?: string;
  emojis?: Partial<Record<"STRIKE"|"SPARE"|"TURKEY"|"PERFECT"|"FOUL"|"PLAYER_JOINED"|"PLAYER_LEFT"|"_any", string[]>>;
  phrases?: { good?: string[]; bad?: string[] };
}
export interface ThemeMascotItem {
  name?: string;
  role?: string;
  avatar?: string;
  genre?: string;
  styleLabel?: string;
  emoji: string; anim: string; text?: string; quotes: string[];
}
export interface ThemeAudioConfig {
  leadWave: OscillatorType; subWave: OscillatorType;
  fx: string;
  reverbMix: number;
  rhythmStyle: "arcade"|"disco"|"synth"|"action"|"oriental"|"royal"|"playful"|"warm"|"folk"|"racing"|(string & {});
  scale: number[];
    strikeJingle?: { notes: number[]; durs?: number[]; wave?: OscillatorType; subWave?: OscillatorType; slide?: number };
    welcomeJingle?: { notes: number[]; durs?: number[]; wave?: OscillatorType };
    missJingle?: { notes: number[]; durs?: number[]; wave?: OscillatorType };
    bgLoop?: { notes: number[]; bass: number[]; stepMs: number; wave?: OscillatorType };
    sfx?: { strike?: string; spare?: string; miss?: string; foul?: string };
  tempoBpm?: number;
  melodyNotes?: number[];
}
export interface ThemeBallIndicatorConfig {
  style?: "biathlon" | "pandora-seeds" | "cyber-katanas" | "mk-dragon" | "killbill-katana" | "wot-shells" | "gta-wanted" | "jdm-tachometer" | "cyber-hud" | "matrix-code" | "cosmic-orbits" | "ocean-pearls" | "persia-hourglass" | "japan-lanterns" | "football-scoreboard" | "handoff-yards" | "proleague-broadcast" | "kids-stars" | "lego-bricks" | "fixies-gears" | "kolobok-buns" | "popit-bubbles" | "zohan-disco" | "newyear-ornaments" | "russia-stars" | "kuban-sunflowers" | "military-radar" | "mario-blocks" | "pacman-maze" | "minecraft-blocks" | "retro-hearts" | "neon-hud" | "royal-crest" | "diamond-sparkle";
  frameBg?: string;
  frameBorder?: string;
  closedBg?: string;
  closedBorder?: string;
  closedText?: string;
  closedIcon?: string;
  aimBorder?: string;
  aimText?: string;
  aimCrosshair?: string;
  bonusText?: string;
  custom?: {
    frameBg?: string; frameBorder?: string;
    closedCls?: string; missCls?: string; aimCls?: string; readyCls?: string; bonusCls?: string;
    closedIcon?: string; missIcon?: string; aimIcon?: string; bonusIcon?: string;
    ball1Icon?: string; ball2Icon?: string;
    ball1Label?: string; ball2Label?: string;
    label?: string; labelColor?: string; shape?: string;
  };
}

export interface ThemeWelcomeConfig {
  title?: string; subtitle?: string; badge?: string;
  borderColor?: string; glowColor?: string; emojis?: string[];
}

export interface ThemePinDeckConfig {
  standFill?: string; standStroke?: string; stripeColor?: string; numberColor?: string;
  fallenFill?: string; fallenStroke?: string; fallenNumberColor?: string;
  deckBorder?: string; deckGlow?: string; strikeText?: string;
  fallEffect?: "glitch" | "sparks" | "shatter" | "fade";
}

export interface ThemePlugin {
  id: string; name: string;
  category?: "classic"|"kids"|"games"|"movies"|"sport"|"custom";
  emoji: string; previewBg: string;
  board: ThemeBoardConfig;
  idle?: ThemeIdleConfig;
  standby?: ThemeStandbyAccent;
  welcome?: ThemeWelcomeConfig;
  pinDeck?: ThemePinDeckConfig;
  postGame?: ThemePostGameConfig;
  banners?: ThemeBannerConfig;
  mascots?: ThemeMascotItem[];
  ballIndicator?: ThemeBallIndicatorConfig;
  audio?: ThemeAudioConfig;
}
