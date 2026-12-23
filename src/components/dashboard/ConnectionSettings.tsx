import React, { useState } from 'react';
import { Wifi, WifiOff, AlertTriangle } from 'lucide-react';
import { type ConnectionStatus, FARM_CONSTANTS } from '../../types/farm';

interface ConnectionSettingsProps {
  ipAddress: string;
  connectionStatus: ConnectionStatus;
  statusDetail: string;
  lastError: string | null;
  isSimulation: boolean;
  onConnect: (ip: string) => void;
  onDisconnect: () => void;
}

export const ConnectionSettings: React.FC<ConnectionSettingsProps> = ({
  ipAddress,
  connectionStatus,
  statusDetail,
  lastError,
  isSimulation,
  onConnect,
  onDisconnect,
}) => {
  const [inputIp, setInputIp] = useState(ipAddress);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onConnect(inputIp);
  };

  const isConnected = connectionStatus === 'connected';

  return (
    <div className="rounded-xl border border-emerald-900/50 bg-[#111c17] p-4">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          {isConnected ? (
            <Wifi className="w-4 h-4 text-emerald-400" />
          ) : (
            <WifiOff className="w-4 h-4 text-zinc-400" />
          )}
          <h3 className="text-sm font-semibold text-zinc-100">
            ESP32 Local Wi-Fi Connection
          </h3>
        </div>
        <span className="text-[11px] font-mono text-zinc-400">
          ws://{inputIp || 'ESP32_IP'}:{FARM_CONSTANTS.WS_PORT}
        </span>
      </div>

      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={inputIp}
          onChange={(e) => setInputIp(e.target.value)}
          placeholder="e.g. 192.168.1.100"
          className="flex-1 bg-[#0b1310] border border-emerald-900/60 rounded-lg px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
        />
        <button
          type="submit"
          className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition-colors cursor-pointer"
        >
          Save & Connect
        </button>
        {(isConnected || connectionStatus === 'connecting') && (
          <button
            type="button"
            onClick={onDisconnect}
            className="px-3 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium transition-colors cursor-pointer"
          >
            Disconnect
          </button>
        )}
      </form>

      <div className="mt-2.5 flex items-center justify-between text-xs">
        <span className="text-zinc-400">{statusDetail}</span>
        {isSimulation && (
          <span className="text-amber-400 font-medium">
            Hardware mode paused (Simulation active)
          </span>
        )}
      </div>

      {lastError && (
        <div className="mt-2 flex items-center gap-1.5 text-xs text-red-400 bg-red-950/30 border border-red-800/40 rounded-lg px-2.5 py-1.5">
          <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
          <span>{lastError}</span>
        </div>
      )}
    </div>
  );
};
