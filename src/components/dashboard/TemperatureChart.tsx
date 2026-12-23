import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ReferenceLine,
  CartesianGrid,
} from 'recharts';
import { FARM_CONSTANTS, type HistoryPoint } from '../../types/farm';

interface TemperatureChartProps {
  history: HistoryPoint[];
}

export const TemperatureChart: React.FC<TemperatureChartProps> = ({ history }) => {
  return (
    <div className="rounded-xl border border-emerald-900/50 bg-[#111c17] p-4 flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-zinc-100">Temperature History (°C)</h3>
        <span className="text-[11px] text-zinc-400">
          Fan ON ≥ {FARM_CONSTANTS.FAN_ON_TEMP}°C | OFF ≤ {FARM_CONSTANTS.FAN_OFF_TEMP}°C
        </span>
      </div>
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={history} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e3329" />
            <XAxis dataKey="time" stroke="#6b7280" fontSize={10} tick={{ fill: '#9ca3af' }} />
            <YAxis
              domain={[15, 45]}
              stroke="#6b7280"
              fontSize={10}
              tick={{ fill: '#9ca3af' }}
            />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f1a15',
                borderColor: '#1f3a2e',
                borderRadius: '8px',
                fontSize: '12px',
              }}
            />
            <ReferenceLine
              y={FARM_CONSTANTS.FAN_ON_TEMP}
              stroke="#ef4444"
              strokeDasharray="4 4"
              label={{ value: 'FAN ON (32°C)', fill: '#ef4444', fontSize: 10, position: 'insideTopRight' }}
            />
            <ReferenceLine
              y={FARM_CONSTANTS.FAN_OFF_TEMP}
              stroke="#22c55e"
              strokeDasharray="4 4"
              label={{ value: 'FAN OFF (30°C)', fill: '#22c55e', fontSize: 10, position: 'insideBottomRight' }}
            />
            <Line
              type="monotone"
              dataKey="temperature"
              name="Temp (°C)"
              stroke="#fb923c"
              strokeWidth={2}
              dot={false}
              isAnimationActive={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
