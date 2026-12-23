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

interface SoilMoistureChartProps {
  history: HistoryPoint[];
}

export const SoilMoistureChart: React.FC<SoilMoistureChartProps> = ({ history }) => {
  return (
    <div className="rounded-xl border border-emerald-900/50 bg-[#111c17] p-4 flex flex-col">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-sm font-semibold text-zinc-100">Soil Moisture History (Raw)</h3>
        <span className="text-[11px] text-zinc-400">
          Dry ≥ {FARM_CONSTANTS.SOIL_DRY_THRESHOLD} | Wet ≤ {FARM_CONSTANTS.SOIL_WET_THRESHOLD}
        </span>
      </div>
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={history} margin={{ top: 8, right: 12, left: -12, bottom: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e3329" />
            <XAxis dataKey="time" stroke="#6b7280" fontSize={10} tick={{ fill: '#9ca3af' }} />
            <YAxis
              domain={[1000, 4095]}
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
              y={FARM_CONSTANTS.SOIL_DRY_THRESHOLD}
              stroke="#f97316"
              strokeDasharray="4 4"
              label={{ value: 'DRY (3000)', fill: '#f97316', fontSize: 10, position: 'insideTopRight' }}
            />
            <ReferenceLine
              y={FARM_CONSTANTS.SOIL_WET_THRESHOLD}
              stroke="#22c55e"
              strokeDasharray="4 4"
              label={{ value: 'WET (2000)', fill: '#22c55e', fontSize: 10, position: 'insideBottomRight' }}
            />
            <Line
              type="monotone"
              dataKey="soilMoistureRaw"
              name="Soil Raw"
              stroke="#38bdf8"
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
