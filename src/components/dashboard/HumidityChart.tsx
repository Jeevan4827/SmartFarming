import React from 'react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import type { HistoryPoint } from '../../types/farm';

interface HumidityChartProps {
  history: HistoryPoint[];
}

export const HumidityChart: React.FC<HumidityChartProps> = ({ history }) => {
  return (
    <div className="rounded-xl border border-emerald-900/50 bg-[#111c17] p-4 flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-zinc-100">Relative Humidity (%)</h3>
        <span className="text-[11px] text-zinc-400">DHT11 Sensor</span>
      </div>
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={history} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e3329" />
            <XAxis dataKey="time" stroke="#6b7280" fontSize={10} tick={{ fill: '#9ca3af' }} />
            <YAxis
              domain={[0, 100]}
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
            <Area
              type="monotone"
              dataKey="humidity"
              name="Humidity (%)"
              stroke="#2dd4bf"
              fill="#2dd4bf"
              fillOpacity={0.18}
              strokeWidth={2}
              isAnimationActive={false}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
