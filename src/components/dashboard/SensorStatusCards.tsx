import React from 'react';
import {
  Wifi,
  WifiOff,
  Droplets,
  Sprout,
  Power,
  Thermometer,
  Wind,
  Clock,
  CloudRain,
} from 'lucide-react';
import {
  type ConnectionStatus,
  FARM_CONSTANTS,
  type FarmSensorPayload,
} from '../../types/farm';

interface SensorStatusCardsProps {
  data: FarmSensorPayload | null;
  connectionStatus: ConnectionStatus;
  isSimulation: boolean;
  isStale: boolean;
  lastReceivedAt: number | null;
  onTempClick?: () => void;
}

export const SensorStatusCards: React.FC<SensorStatusCardsProps> = ({
  data,
  connectionStatus,
  isSimulation,
  isStale,
  lastReceivedAt,
  onTempClick,
}) => {
  const isLive = isSimulation || (connectionStatus === 'connected' && !isStale && data?.deviceOnline);

  const formatLastUpdated = () => {
    if (!lastReceivedAt) return 'Never';
    return new Date(lastReceivedAt).toLocaleTimeString();
  };

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {/* 1. ESP32 Connection Status */}
      <div
        className={`rounded-xl p-3.5 border transition-colors ${
          isSimulation
            ? 'bg-amber-950/30 border-amber-700/50'
            : isLive
            ? 'bg-emerald-950/40 border-emerald-700/50'
            : 'bg-zinc-900/70 border-zinc-700/60'
        }`}
      >
        <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
          <span>ESP32 Status</span>
          {isLive || isSimulation ? (
            <Wifi className={`w-4 h-4 ${isSimulation ? 'text-amber-400' : 'text-emerald-400'}`} />
          ) : (
            <WifiOff className="w-4 h-4 text-zinc-500" />
          )}
        </div>
        <div
          className={`text-lg font-bold tracking-tight ${
            isSimulation
              ? 'text-amber-400'
              : isLive
              ? 'text-emerald-400'
              : 'text-zinc-400'
          }`}
        >
          {isSimulation ? 'SIMULATED' : isLive ? 'ONLINE' : isStale ? 'STALE' : 'OFFLINE'}
        </div>
        <div className="text-[11px] text-zinc-400 mt-0.5 truncate">
          {isSimulation ? 'Local simulation active' : `Port ${FARM_CONSTANTS.WS_PORT} Wi-Fi`}
        </div>
      </div>

      {/* 2. Soil Moisture Reading */}
      <div className="rounded-xl p-3.5 border bg-[#111c17] border-emerald-900/50">
        <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
          <span>Soil Moisture ({FARM_CONSTANTS.SOIL_SENSOR_PIN})</span>
          <Droplets className="w-4 h-4 text-sky-400" />
        </div>
        <div className="text-lg font-bold text-zinc-100">
          {isLive && data ? data.soilMoistureRaw : '---'}
          <span className="text-xs font-normal text-zinc-400 ml-1">raw</span>
        </div>
        <div className="text-[11px] text-zinc-400 mt-0.5">
          Dry ≥ {FARM_CONSTANTS.SOIL_DRY_THRESHOLD} | Wet ≤ {FARM_CONSTANTS.SOIL_WET_THRESHOLD}
        </div>
      </div>

      {/* 3. Soil Condition */}
      <div
        className={`rounded-xl p-3.5 border transition-colors ${
          !isLive || !data
            ? 'bg-zinc-900/70 border-zinc-700/60'
            : data.soilStatus === 'DRY'
            ? 'bg-orange-950/40 border-orange-700/50'
            : 'bg-emerald-950/40 border-emerald-700/50'
        }`}
      >
        <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
          <span>Soil Condition</span>
          <Sprout
            className={`w-4 h-4 ${
              !isLive || !data
                ? 'text-zinc-500'
                : data.soilStatus === 'DRY'
                ? 'text-orange-400'
                : 'text-emerald-400'
            }`}
          />
        </div>
        <div
          className={`text-lg font-bold ${
            !isLive || !data
              ? 'text-zinc-400'
              : data.soilStatus === 'DRY'
              ? 'text-orange-400'
              : 'text-emerald-400'
          }`}
        >
          {isLive && data ? data.soilStatus : 'OFFLINE'}
        </div>
        <div className="text-[11px] text-zinc-400 mt-0.5">
          {isLive && data
            ? data.soilStatus === 'DRY'
              ? 'Irrigation needed'
              : 'Moisture optimal'
            : 'Waiting for data'}
        </div>
      </div>

      {/* 4. Water Pump Status */}
      <div
        className={`rounded-xl p-3.5 border transition-colors ${
          !isLive || !data
            ? 'bg-zinc-900/70 border-zinc-700/60'
            : data.pumpON
            ? 'bg-sky-950/45 border-sky-600/60'
            : 'bg-[#111c17] border-emerald-900/50'
        }`}
      >
        <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
          <span>Water Pump ({FARM_CONSTANTS.PUMP_CONTROL_PIN})</span>
          <Power
            className={`w-4 h-4 ${
              !isLive || !data
                ? 'text-zinc-500'
                : data.pumpON
                ? 'text-sky-400'
                : 'text-zinc-400'
            }`}
          />
        </div>
        <div
          className={`text-lg font-bold ${
            !isLive || !data
              ? 'text-zinc-400'
              : data.pumpON
              ? 'text-sky-400'
              : 'text-zinc-200'
          }`}
        >
          {isLive && data ? (data.pumpON ? 'ON' : 'OFF') : '---'}
        </div>
        <div className="text-[11px] text-zinc-400 mt-0.5">
          {isLive && data
            ? data.pumpON
              ? 'Irrigating crop beds'
              : 'Standby'
            : 'Inactive'}
        </div>
      </div>

      {/* 5. Temperature */}
      <button
        type="button"
        onClick={onTempClick}
        title="Click to manually adjust temperature"
        className={`text-left rounded-xl p-3.5 border transition-colors cursor-pointer hover:ring-1 hover:ring-orange-500/50 ${
          !isLive || !data
            ? 'bg-zinc-900/70 border-zinc-700/60'
            : data.temperature >= FARM_CONSTANTS.FAN_ON_TEMP
            ? 'bg-red-950/40 border-red-700/60'
            : data.temperature > FARM_CONSTANTS.FAN_OFF_TEMP
            ? 'bg-orange-950/35 border-orange-700/50'
            : 'bg-[#111c17] border-emerald-900/50'
        }`}
      >
        <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
          <span>Temperature ({FARM_CONSTANTS.DHT11_PIN})</span>
          <Thermometer
            className={`w-4 h-4 ${
              !isLive || !data
                ? 'text-zinc-500'
                : data.temperature >= FARM_CONSTANTS.FAN_ON_TEMP
                ? 'text-red-400'
                : 'text-orange-400'
            }`}
          />
        </div>
        <div
          className={`text-lg font-bold ${
            !isLive || !data
              ? 'text-zinc-400'
              : data.temperature >= FARM_CONSTANTS.FAN_ON_TEMP
              ? 'text-red-400'
              : 'text-zinc-100'
          }`}
        >
          {isLive && data ? `${data.temperature.toFixed(1)} °C` : '---'}
        </div>
        <div className="text-[11px] text-zinc-400 mt-0.5">
          ON ≥ {FARM_CONSTANTS.FAN_ON_TEMP}°C | OFF ≤ {FARM_CONSTANTS.FAN_OFF_TEMP}°C
        </div>
      </button>

      {/* 6. Humidity */}
      <div className="rounded-xl p-3.5 border bg-[#111c17] border-emerald-900/50">
        <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
          <span>Humidity ({FARM_CONSTANTS.DHT11_PIN})</span>
          <CloudRain className="w-4 h-4 text-teal-400" />
        </div>
        <div className="text-lg font-bold text-zinc-100">
          {isLive && data ? `${data.humidity.toFixed(1)} %` : '---'}
        </div>
        <div className="text-[11px] text-zinc-400 mt-0.5">DHT11 Relative Humidity</div>
      </div>

      {/* 7. Ventilation Fan Status */}
      <div
        className={`rounded-xl p-3.5 border transition-colors ${
          !isLive || !data
            ? 'bg-zinc-900/70 border-zinc-700/60'
            : data.fanON
            ? 'bg-emerald-950/45 border-emerald-600/60'
            : 'bg-[#111c17] border-emerald-900/50'
        }`}
      >
        <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
          <span>Ventilation Fan ({FARM_CONSTANTS.FAN_CONTROL_PIN})</span>
          <Wind
            className={`w-4 h-4 ${
              !isLive || !data
                ? 'text-zinc-500'
                : data.fanON
                ? 'text-emerald-400'
                : 'text-zinc-400'
            }`}
          />
        </div>
        <div
          className={`text-lg font-bold ${
            !isLive || !data
              ? 'text-zinc-400'
              : data.fanON
              ? 'text-emerald-400'
              : 'text-zinc-200'
          }`}
        >
          {isLive && data ? (data.fanON ? 'ON' : 'OFF') : '---'}
        </div>
        <div className="text-[11px] text-zinc-400 mt-0.5">
          {isLive && data
            ? data.fanON
              ? 'Cooling greenhouse'
              : 'Standby'
            : 'Inactive'}
        </div>
      </div>

      {/* 8. Last Data Received */}
      <div className="rounded-xl p-3.5 border bg-[#111c17] border-emerald-900/50">
        <div className="flex items-center justify-between text-xs text-zinc-400 mb-1.5">
          <span>Last Data Received</span>
          <Clock className="w-4 h-4 text-zinc-400" />
        </div>
        <div className="text-lg font-bold text-zinc-100">{formatLastUpdated()}</div>
        <div className="text-[11px] text-zinc-400 mt-0.5">
          {isStale && !isSimulation ? 'Data stale (>8s)' : 'Rolling telemetry'}
        </div>
      </div>
    </div>
  );
};
