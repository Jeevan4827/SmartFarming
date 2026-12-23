export type SoilStatus = 'DRY' | 'MOIST';

export interface FarmSensorPayload {
  deviceOnline: boolean;
  soilMoistureRaw: number;
  soilStatus: SoilStatus;
  pumpON: boolean;
  temperature: number;
  humidity: number;
  fanON: boolean;
  lastUpdated: number;
}

export type ConnectionStatus =
  | 'disconnected'
  | 'connecting'
  | 'connected'
  | 'stale'
  | 'error';

export type EventCategory = 'irrigation' | 'ventilation' | 'connection';
export type EventSeverity = 'info' | 'warning' | 'success' | 'critical';
export type EventSource = 'hardware' | 'simulation';

export interface ActivityEvent {
  id: string;
  timestamp: string;
  message: string;
  category: EventCategory;
  severity: EventSeverity;
  source: EventSource;
}

export interface HistoryPoint {
  time: string;
  timestamp: number;
  soilMoistureRaw: number;
  temperature: number;
  humidity: number;
}

export const FARM_CONSTANTS = {
  SOIL_SENSOR_PIN: 'GPIO 34',
  PUMP_CONTROL_PIN: 'GPIO 25',
  SOIL_DRY_THRESHOLD: 3000,
  SOIL_WET_THRESHOLD: 2000,
  DHT11_PIN: 'GPIO 14',
  FAN_CONTROL_PIN: 'GPIO 26',
  FAN_ON_TEMP: 32,
  FAN_OFF_TEMP: 30,
  WS_PORT: 81,
  STALE_TIMEOUT_MS: 8000,
  RECONNECT_DELAY_MS: 3000,
  MAX_HISTORY_POINTS: 40,
  MAX_LOG_EVENTS: 60,
} as const;

