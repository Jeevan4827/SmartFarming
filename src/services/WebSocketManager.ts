import { type ConnectionStatus, FARM_CONSTANTS, type FarmSensorPayload } from '../types/farm';

export interface WebSocketCallbacks {
  onData: (data: FarmSensorPayload) => void;
  onStatusChange: (status: ConnectionStatus, detail?: string) => void;
  onError: (error: string) => void;
}

export class WebSocketManager {
  private ws: WebSocket | null = null;
  private ipAddress = '';
  private reconnectTimer: number | null = null;
  private shouldReconnect = false;
  private callbacks: WebSocketCallbacks;

  constructor(callbacks: WebSocketCallbacks) {
    this.callbacks = callbacks;
  }

  public connect(ipAddress: string): void {
    const cleanIp = ipAddress.trim().replace(/^ws:\/\//, '').replace(/:\d+$/, '');
    if (!cleanIp) {
      this.callbacks.onError('Please enter a valid ESP32 IP address.');
      return;
    }

    this.ipAddress = cleanIp;
    this.shouldReconnect = true;
    this.clearReconnectTimer();
    this.closeSocket();

    const url = `ws://${this.ipAddress}:${FARM_CONSTANTS.WS_PORT}`;
    this.callbacks.onStatusChange('connecting', `Connecting to ${url}...`);

    try {
      const socket = new WebSocket(url);
      this.ws = socket;

      socket.onopen = () => {
        if (this.ws !== socket) return;
        this.callbacks.onStatusChange('connected', `Connected to ${url}`);
      };

      socket.onmessage = (event) => {
        if (this.ws !== socket) return;
        try {
          const parsed = JSON.parse(event.data);
          if (this.isValidPayload(parsed)) {
            this.callbacks.onData(parsed);
          } else {
            this.callbacks.onError('Received malformed JSON payload from ESP32.');
          }
        } catch {
          this.callbacks.onError('Failed to parse WebSocket message as JSON.');
        }
      };

      socket.onerror = () => {
        if (this.ws !== socket) return;
        this.callbacks.onStatusChange('error', `WebSocket error on ${url}`);
        this.callbacks.onError(`Connection error with ${url}`);
      };

      socket.onclose = () => {
        if (this.ws !== socket) return;
        this.ws = null;
        if (this.shouldReconnect) {
          this.callbacks.onStatusChange('disconnected', 'Disconnected. Retrying...');
          this.scheduleReconnect();
        } else {
          this.callbacks.onStatusChange('disconnected', 'Disconnected');
        }
      };
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to open WebSocket';
      this.callbacks.onStatusChange('error', msg);
      this.callbacks.onError(msg);
      if (this.shouldReconnect) {
        this.scheduleReconnect();
      }
    }
  }

  public disconnect(): void {
    this.shouldReconnect = false;
    this.clearReconnectTimer();
    this.closeSocket();
    this.callbacks.onStatusChange('disconnected', 'Disconnected by user');
  }

  public sendJson(payload: Record<string, unknown>): boolean {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(payload));
      return true;
    }
    return false;
  }

  private closeSocket(): void {
    if (this.ws) {
      this.ws.onopen = null;
      this.ws.onmessage = null;
      this.ws.onerror = null;
      this.ws.onclose = null;
      try {
        this.ws.close();
      } catch {
        // ignore close errors
      }
      this.ws = null;
    }
  }

  private scheduleReconnect(): void {
    this.clearReconnectTimer();
    this.reconnectTimer = window.setTimeout(() => {
      if (this.shouldReconnect && this.ipAddress) {
        this.connect(this.ipAddress);
      }
    }, FARM_CONSTANTS.RECONNECT_DELAY_MS);
  }

  private clearReconnectTimer(): void {
    if (this.reconnectTimer !== null) {
      window.clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }
  }

  private isValidPayload(data: unknown): data is FarmSensorPayload {
    if (!data || typeof data !== 'object') return false;
    const d = data as Record<string, unknown>;
    return (
      typeof d.deviceOnline === 'boolean' &&
      typeof d.soilMoistureRaw === 'number' &&
      (d.soilStatus === 'DRY' || d.soilStatus === 'MOIST') &&
      typeof d.pumpON === 'boolean' &&
      typeof d.temperature === 'number' &&
      typeof d.humidity === 'number' &&
      typeof d.fanON === 'boolean' &&
      typeof d.lastUpdated === 'number'
    );
  }
}
