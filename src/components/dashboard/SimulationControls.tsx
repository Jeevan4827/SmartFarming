import React from 'react';
import { Sliders, Droplets, Wind, Flame, Snowflake } from 'lucide-react';
import { FARM_CONSTANTS } from '../../types/farm';

interface SimulationControlsProps {
  isSimulation: boolean;
  onToggleSimulation: (enabled: boolean) => void;
  simSoilRaw: number;
  simTemp: number;
  simHumidity: number;
  simPumpON: boolean;
  simFanON: boolean;
  onChangeSoil: (val: number) => void;
  onChangeTemp: (val: number) => void;
  onChangeHumidity: (val: number) => void;
  onTogglePumpManual: () => void;
  onToggleFanManual: () => void;
}

export const SimulationControls: React.FC<SimulationControlsProps> = ({
  isSimulation,
  onToggleSimulation,
  simSoilRaw,
  simTemp,
  simHumidity,
  simPumpON,
  simFanON,
  onChangeSoil,
  onChangeTemp,
  onChangeHumidity,
  onTogglePumpManual,
  onToggleFanManual,
}) => {
  return (
    <div
      className={`rounded-xl border p-4 transition-colors ${
        isSimulation
          ? 'bg-amber-950/20 border-amber-700/60'
          : 'bg-[#111c17] border-emerald-900/50'
      }`}
    >
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Sliders className={`w-4 h-4 ${isSimulation ? 'text-amber-400' : 'text-zinc-400'}`} />
          <h3 className="text-sm font-semibold text-zinc-100">
            Developer Simulation Mode
          </h3>
          {isSimulation && (
            <span className="px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-amber-500/20 text-amber-300 border border-amber-600/50">
              SIMULATION MODE
            </span>
          )}
        </div>

        <button
          onClick={() => onToggleSimulation(!isSimulation)}
          className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
            isSimulation
              ? 'bg-amber-500 hover:bg-amber-400 text-zinc-950'
              : 'bg-zinc-800 hover:bg-zinc-700 text-zinc-200'
          }`}
        >
          {isSimulation ? 'Exit Simulation' : 'Enable Simulation'}
        </button>
      </div>

      {!isSimulation ? (
        <p className="text-xs text-zinc-400">
          Enable Simulation Mode to test 3D irrigation, fan rotation, charts, and automation
          logic without an ESP32 connected. Simulation controls never override hardware readings.
        </p>
      ) : (
        <div className="space-y-3.5">
          {/* Soil Moisture Slider + Quick Triggers */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-zinc-300">
                Soil Moisture Raw: <strong className="text-sky-400">{simSoilRaw}</strong>
              </span>
              <span className="text-zinc-400">
                Dry ≥ {FARM_CONSTANTS.SOIL_DRY_THRESHOLD} | Wet ≤ {FARM_CONSTANTS.SOIL_WET_THRESHOLD}
              </span>
            </div>
            <input
              type="range"
              min={1200}
              max={4000}
              step={50}
              value={simSoilRaw}
              onChange={(e) => onChangeSoil(Number(e.target.value))}
              className="w-full accent-sky-400 cursor-pointer"
            />
            <div className="flex flex-wrap gap-2 mt-1.5">
              <button
                onClick={() => onChangeSoil(3400)}
                className="px-2.5 py-1 rounded bg-orange-950/60 hover:bg-orange-900/70 border border-orange-700/50 text-orange-300 text-xs cursor-pointer"
              >
                Trigger Dry Soil (3400)
              </button>
              <button
                onClick={() => onChangeSoil(1800)}
                className="px-2.5 py-1 rounded bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-700/50 text-emerald-300 text-xs cursor-pointer"
              >
                Trigger Moist Soil (1800)
              </button>
              <button
                onClick={onTogglePumpManual}
                className={`px-2.5 py-1 rounded border text-xs flex items-center gap-1 cursor-pointer ${
                  simPumpON
                    ? 'bg-sky-600/30 border-sky-500 text-sky-200'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-300'
                }`}
              >
                <Droplets className="w-3 h-3" />
                Pump: {simPumpON ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          {/* Temperature Slider + Quick Triggers */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-zinc-300">
                Temperature: <strong className="text-orange-400">{simTemp.toFixed(1)} °C</strong>
              </span>
              <span className="text-zinc-400">
                Fan ON ≥ {FARM_CONSTANTS.FAN_ON_TEMP}°C | OFF ≤ {FARM_CONSTANTS.FAN_OFF_TEMP}°C
              </span>
            </div>
            <input
              type="range"
              min={20}
              max={42}
              step={0.5}
              value={simTemp}
              onChange={(e) => onChangeTemp(Number(e.target.value))}
              className="w-full accent-orange-400 cursor-pointer"
            />
            <div className="flex flex-wrap gap-2 mt-1.5">
              <button
                onClick={() => onChangeTemp(34.5)}
                className="px-2.5 py-1 rounded bg-red-950/60 hover:bg-red-900/70 border border-red-700/50 text-red-300 text-xs flex items-center gap-1 cursor-pointer"
              >
                <Flame className="w-3 h-3" />
                Trigger Fan ON (34.5°C)
              </button>
              <button
                onClick={() => onChangeTemp(28.0)}
                className="px-2.5 py-1 rounded bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-700/50 text-emerald-300 text-xs flex items-center gap-1 cursor-pointer"
              >
                <Snowflake className="w-3 h-3" />
                Trigger Fan OFF (28.0°C)
              </button>
              <button
                onClick={onToggleFanManual}
                className={`px-2.5 py-1 rounded border text-xs flex items-center gap-1 cursor-pointer ${
                  simFanON
                    ? 'bg-emerald-600/30 border-emerald-500 text-emerald-200'
                    : 'bg-zinc-800 border-zinc-700 text-zinc-300'
                }`}
              >
                <Wind className="w-3 h-3" />
                Fan: {simFanON ? 'ON' : 'OFF'}
              </button>
            </div>
          </div>

          {/* Humidity Slider */}
          <div>
            <div className="flex justify-between text-xs mb-1">
              <span className="text-zinc-300">
                Humidity: <strong className="text-teal-400">{simHumidity.toFixed(0)} %</strong>
              </span>
            </div>
            <input
              type="range"
              min={25}
              max={95}
              step={1}
              value={simHumidity}
              onChange={(e) => onChangeHumidity(Number(e.target.value))}
              className="w-full accent-teal-400 cursor-pointer"
            />
          </div>
        </div>
      )}
    </div>
  );
};

