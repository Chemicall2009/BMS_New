export type LaneStatus = "free" | "busy" | "paused" | "settlement" | "critical" | "finished" | "time_expired";

export interface Player {
  name: string;
  frames: number[][];
  totalScore: number;
  avatar?: string;
}

export interface Tariff {
  id: string;
  name: string;
  price: number;
}

export interface Lane {
  rake_busy?: boolean;
  rakeBusy?: boolean;
  _force_rake_indicator?: boolean;
  theme?: string;
  startedAt?: string;
  sensorFault?: { sensor: string; at?: string } | null;
  id: number;
  status: LaneStatus;
  players: Player[];
  currentFrame: number;
  currentPlayerIndex: number;
  timeLeft: number;
  duration: number; // Total duration in minutes
  tariff: Tariff | null;
  paymentType: "prepaid" | "postpaid";
  isPaid: boolean;
  lastGame?: any;
  linkedLaneId?: number;
  spd_cms?: number;
  to_pins_ms?: number;
  t12_ms?: number;
  standingPins?: number[];
  foul?: boolean;
  gameOver?: boolean;
}

export interface Shift {
  id: string;
  startTime: string;
  endTime?: string;
  isOpen: boolean;
  revenue: number;
  previousShiftRevenue: number;
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  type: "game_start" | "game_stop" | "payment" | "shift_open" | "shift_close" | "error";
  message: string;
}

export interface TVPanelSettings {
  quality?: number;
  soundQuality?: number;
  welcomeScreenDurationSec?: number;
  postGameDurationSec?: number;
  idleCharactersDelaySec?: number;
  idleCharactersIntensity?: "subtle" | "normal" | "active";
  bannerDurationSec?: number;
  autoRotateThemes?: boolean;
  showThemeBadge?: boolean;
  showPinDeck?: boolean;
  showTicker?: boolean;
  welcomeScreenEnabled?: boolean;
  idleCharactersEnabled?: boolean;
  oledBurnInProtection?: boolean;
  kidsCoopGoalEnabled?: boolean;
  birthdayCrownEnabled?: boolean;
  standbyMode?: string;
  standbySlideSec?: number;
  themeId: string;
  resolution: string;
  scale: number;
  scoreFontScale?: number; // 50-150 (% от базового размера)
  showSpeed: boolean;
  showAverage: boolean;
  eventAnimations: boolean;
  showLeader: boolean;
  autoRefreshInterval: number;
}

export interface DatabaseSettings {
  type: "sqlite" | "postgresql";
  path: string;
  host?: string;
  port?: number;
  username?: string;
  password?: string;
  database?: string;
}

export interface MqttSettings {
  enabled: boolean;
  brokerUrl: string;
  port: number;
  clientId: string;
  username?: string;
  password?: string;
  topicPrefix: string;
}

export interface WifiSettings {
  enabled: boolean;
  mode: "ap" | "sta";
  ssid: string;
  password: string;
  channel: number;
  hidden: boolean;
  ipAddress: string;
  netmask: string;
  autoReconnect: boolean;
}

export interface InterfaceSettings {
  interfaceName: string;
  dhcpMode: "static" | "dhcp";
  ipAddress: string;
  netmask: string;
  gateway: string;
  dns1: string;
  dns2: string;
}

export interface DhcpServerSettings {
  enabled: boolean;
  startIp: string;
  endIp: string;
  leaseHours: number;
}

export interface NetworkSettings {
  canonicalIp: string;
  subnetMask: string;
  gateway: string;
  broadcastIp: string;
  udpEventsPort: number;
  udpCommandsPort: number;
  restWsPort: number;
  autoDiscoveryEnabled: boolean;
  discoveryIntervalSec: number;
  mdnsPrefix: string;
  wifi: WifiSettings;
  ethernet: InterfaceSettings;
  dhcpServer: DhcpServerSettings;
}

export interface DiscoveredDevice {
  id: string;
  deviceType: "FBox32" | "ESP32-CAM" | "Display";
  macAddress: string;
  ipAddress: string;
  firmwareVersion: string;
  laneId: number | null;
  status: "online" | "unbound" | "offline";
  lastSeen: string;
  rssi?: number;
  discoveryState?: string;
  error?: string;
  rawHb?: string;
}

export interface SystemSettings {
  clubLogo?: string;
  clubTagline?: string;
  clubPhone?: string;
  workingHours?: string;
  wifiSsid?: string;
  wifiPassword?: string;
  staffData?: any;
  clubName: string;
  laneCount: number;
  currency: string;
  taxRate: number;
  tvSettings: TVPanelSettings;
  dbSettings: DatabaseSettings;
  mqttSettings: MqttSettings;
  networkSettings: NetworkSettings;
}

export interface ROI {
  pinId: number;
  x: number; // percentage 0-100
  y: number; // percentage 0-100
  radius: number; // percentage 0-100
}

export interface RecognitionResult {
  pins: number[]; // 1 for standing, 0 for fallen
  confidence: number;
  timestamp: string;
  beforeImageUrl?: string;
  afterImageUrl?: string;
}

export interface ESP32Cam {
  lane_id?: number;
  id: string;
  laneId: number;
  status: "online" | "offline";
  lastHeartbeat: string;
  ipAddress: string;
  firmwareVersion: string;
  streamUrl?: string;
  rois: ROI[];
  lastResult?: RecognitionResult;
  settings: {
    threshold: number;
    adaptiveK: number;
    medianFilter: boolean;
    recognitionDelay: number; // ms
  };
}

export interface BCM {
  id: string;
  laneId: number;
  status: "online" | "offline";
  lastHeartbeat: string;
  ipAddress: string;
  firmwareVersion: string;
  relays: { id: number; name: string; state: boolean }[];
}

export interface EquipmentState {
  cameras: ESP32Cam[];
  bcms: BCM[];
}

export interface Stats {
  totalRevenue: number;
  gamesToday: number;
  activeLanes: number;
  hourlyRevenue: { hour: string; revenue: number }[];
  centerLoad: number;
  mqttStatus: "connected" | "disconnected" | "connecting";
  activityLogs: ActivityLog[];
  currentShift: Shift;
  equipment: EquipmentState;
}

// BoWSys 5.5.0: FBox Monitor types
export interface FBoxInputState {
  BD1: 0 | 1;
  BD2: 0 | 1;
  FOL: 0 | 1;
  "2ND": 0 | 1;
  LAMP: 0 | 1;
}

export interface FBoxRelayState {
  PWR: 0 | 1;
  CYC: 0 | 1;
  "1_2": 0 | 1;
}

export interface FBoxSnapshot {
  connected: boolean;
  inputs: FBoxInputState;
  relays: FBoxRelayState;
  shot: string;
  spd_cms: number;
  to_pins: number;
  t12: number;
  uptime: number;
  ver: string;
  did: string;
  server: string;
  rssi: number | null;
  drops: number;
  last_udp_out: string;
  last_updated: number;
}

export type DebugScenarioName = "strike" | "spare" | "gutter" | "open" | "split"
  | "tap7" | "tap10" | "foul_in_window" | "foul_strike" | "camera_dead" | "perfect_game";
