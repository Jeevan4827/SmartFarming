import React from 'react';
import type { ActivityEvent } from '../../types/farm';
import { Terminal } from 'lucide-react';

interface ActivityLogProps {
  events: ActivityEvent[];
  onClear: () => void;
}

export const ActivityLog: React.FC<ActivityLogProps> = ({ events, onClear }) => {
  const getSeverityBadge = (severity: ActivityEvent['severity']) => {
    switch (severity) {
      case 'critical':
        return 'bg-red-500/20 text-red-300 border-red-700/40';
      case 'warning':
        return 'bg-orange-500/20 text-orange-300 border-orange-700/40';
      case 'success':
        return 'bg-emerald-500/20 text-emerald-300 border-emerald-700/40';
      default:
        return 'bg-sky-500/20 text-sky-300 border-sky-700/40';
    }
  };

  return (
    <div className="rounded-xl border border-emerald-900/50 bg-[#111c17] p-4 flex flex-col h-72">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Terminal className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-semibold text-zinc-100">
            Irrigation & Ventilation Activity Log
          </h3>
        </div>
        <button
          onClick={onClear}
          className="text-xs text-zinc-400 hover:text-zinc-200 px-2 py-1 rounded bg-zinc-800/60 hover:bg-zinc-800 transition-colors cursor-pointer"
        >
          Clear
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-2 pr-1">
        {events.length === 0 ? (
          <div className="text-xs text-zinc-500 text-center py-8">
            No events recorded yet. Connect to ESP32 or enable Simulation Mode.
          </div>
        ) : (
          events.map((ev) => (
            <div
              key={ev.id}
              className="flex items-start justify-between gap-2 text-xs p-2 rounded-lg bg-[#0b1310] border border-emerald-950/70"
            >
              <div className="flex items-start gap-2 min-w-0">
                <span className="text-zinc-500 font-mono shrink-0">{ev.timestamp}</span>
                <span
                  className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase border shrink-0 ${
                    ev.source === 'simulation'
                      ? 'bg-amber-500/15 text-amber-300 border-amber-700/40'
                      : 'bg-emerald-500/15 text-emerald-300 border-emerald-700/40'
                  }`}
                >
                  {ev.source === 'simulation' ? 'SIM' : 'HW'}
                </span>
                <span className="text-zinc-200 truncate">{ev.message}</span>
              </div>
              <span
                className={`px-1.5 py-0.5 rounded text-[10px] border shrink-0 capitalize ${getSeverityBadge(
                  ev.severity
                )}`}
              >
                {ev.category}
              </span>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
