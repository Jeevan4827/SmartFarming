import { useCallback, useEffect, useRef, useState } from 'react';
import { Sprout, X } from 'lucide-react';
import {
  type ActivityEvent,
  type ConnectionStatus,
  type EventCategory,
  type EventSeverity,
  type EventSource,
  FARM_CONSTANTS,
  type FarmSensorPayload,
  type HistoryPoint,
} from './types/farm';
import { WebSocketManager } from './services/WebSocketManager';
import { evaluateSimulatedAutomation } from './utils/farmAutomation';
import { FarmScene3D } from './components/farm3d/FarmScene3D';
import { SensorStatusCards } from './components/dashboard/SensorStatusCards';
import { SoilMoistureChart } from './components/dashboard/SoilMoistureChart';
import { TemperatureChart } from './components/dashboard/TemperatureChart';
import { HumidityChart } from './components/dashboard/HumidityChart';
import { ActivityLog } from './components/dashboard/ActivityLog';
import { SimulationControls } from './components/dashboard/SimulationControls';

export function App() {
  // Hardware WebSocket state (ESP32 Access Point fixed IP: 192.168.4.1)
  const [connectionStatus, setConnectionStatus] =
    useState<ConnectionStatus>('disconnected');
  const [lastError, setLastError] = useState<string | null>(null);
  const [hardwareData, setHardwareData] = useState<FarmSensorPayload | null>(null);
  const [lastReceivedAt, setLastReceivedAt] = useState<number | null>(null);
  const [isStale, setIsStale] = useState(false);

  // Simulation mode state (Hardware is primary focus by default)
  const [isSimulation, setIsSimulation] = useState(false);
  const [isTempModalOpen, setIsTempModalOpen] = useState(false);
  const [tempOverride, setTempOverride] = useState<number | null>(null);
  const [simSoilRaw, setSimSoilRaw] = useState(2400);
  const [simTemp, setSimTemp] = useState(28.5);
  const [simHumidity, setSimHumidity] = useState(64);
  const [simData, setSimData] = useState<FarmSensorPayload>(() =>
    evaluateSimulatedAutomation(2400, 28.5, 64, false, false)
  );

  // Charts & Activity Log
  const [history, setHistory] = useState<HistoryPoint[]>([]);
  const [events, setEvents] = useState<ActivityEvent[]>([]);

  const wsManagerRef = useRef<WebSocketManager | null>(null);
  const prevStateRef = useRef<{
    soilStatus?: string;
    pumpON?: boolean;
    fanON?: boolean;
    tempHigh?: boolean;
  }>({});

  const addEvent = useCallback(
    (
      message: string,
      category: EventCategory,
      severity: EventSeverity,
      source: EventSource
    ) => {
      const now = new Date();
      const timestamp = now.toLocaleTimeString();
      setEvents((prev) => [
        {
          id: `${now.getTime()}-${Math.random().toString(36).slice(2, 7)}`,
          timestamp,
          message,
          category,
          severity,
          source,
        },
        ...prev.slice(0, FARM_CONSTANTS.MAX_LOG_EVENTS - 1),
      ]);
    },
    []
  );

  const recordTransitions = useCallback(
    (payload: FarmSensorPayload, source: EventSource) => {
      const prev = prevStateRef.current;

      if (prev.soilStatus !== undefined && prev.soilStatus !== payload.soilStatus) {
        if (payload.soilStatus === 'DRY') {
          addEvent('Soil became DRY.', 'irrigation', 'warning', source);
        } else {
          addEvent('Soil became MOIST.', 'irrigation', 'success', source);
        }
      }

      if (prev.pumpON !== undefined && prev.pumpON !== payload.pumpON) {
        addEvent(
          payload.pumpON ? 'Water pump switched ON.' : 'Water pump switched OFF.',
          'irrigation',
          payload.pumpON ? 'info' : 'success',
          source
        );
      }

      const isTempHigh = payload.temperature >= FARM_CONSTANTS.FAN_ON_TEMP;
      if (prev.tempHigh !== undefined && prev.tempHigh !== isTempHigh) {
        if (isTempHigh) {
          addEvent(
            `Temperature exceeded ${FARM_CONSTANTS.FAN_ON_TEMP}°C.`,
            'ventilation',
            'critical',
            source
          );
        } else if (payload.temperature <= FARM_CONSTANTS.FAN_OFF_TEMP) {
          addEvent(
            `Temperature dropped to ${FARM_CONSTANTS.FAN_OFF_TEMP}°C or below.`,
            'ventilation',
            'success',
            source
          );
        }
      }

      if (prev.fanON !== undefined && prev.fanON !== payload.fanON) {
        addEvent(
          payload.fanON
            ? 'Ventilation fan switched ON.'
            : 'Ventilation fan switched OFF.',
          'ventilation',
          payload.fanON ? 'warning' : 'success',
          source
        );
      }

      prevStateRef.current = {
        soilStatus: payload.soilStatus,
        pumpON: payload.pumpON,
        fanON: payload.fanON,
        tempHigh: isTempHigh,
      };
    },
    [addEvent]
  );

  const pushHistory = useCallback((payload: FarmSensorPayload) => {
    const now = Date.now();
    const time = new Date(now).toLocaleTimeString([], {
      hour12: false,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
    setHistory((prev) => [
      ...prev.slice(-(FARM_CONSTANTS.MAX_HISTORY_POINTS - 1)),
      {
        time,
        timestamp: now,
        soilMoistureRaw: payload.soilMoistureRaw,
        temperature: payload.temperature,
        humidity: payload.humidity,
      },
    ]);
  }, []);

  // Initialize WebSocketManager once
  useEffect(() => {
    const manager = new WebSocketManager({
      onData: (payload) => {
        setHardwareData(payload);
        setLastReceivedAt(Date.now());
        setIsStale(false);
        setLastError(null);
      },
      onStatusChange: (status) => {
        setConnectionStatus(status);
        if (status === 'connected') {
          addEvent('ESP32 connected.', 'connection', 'success', 'hardware');
        } else if (status === 'disconnected') {
          addEvent('ESP32 disconnected.', 'connection', 'warning', 'hardware');
        }
      },
      onError: (err) => {
        setLastError(err);
      },
    });
    wsManagerRef.current = manager;
    manager.connect('192.168.4.1');
    return () => {
      manager.disconnect();
    };
  }, [addEvent]);

  // Record hardware transitions & history when in hardware mode
  useEffect(() => {
    if (!isSimulation && hardwareData) {
      recordTransitions(hardwareData, 'hardware');
      pushHistory(hardwareData);
    }
  }, [hardwareData, isSimulation, recordTransitions, pushHistory]);

  // Stale-data detection for hardware mode
  useEffect(() => {
    if (isSimulation) {
      setIsStale(false);
      return;
    }
    const timer = window.setInterval(() => {
      if (lastReceivedAt && Date.now() - lastReceivedAt > FARM_CONSTANTS.STALE_TIMEOUT_MS) {
        setIsStale(true);
      }
    }, 1000);
    return () => window.clearInterval(timer);
  }, [isSimulation, lastReceivedAt]);

  // Periodic simulation telemetry tick (for live charts)
  useEffect(() => {
    if (!isSimulation) return;
    pushHistory(simData);
    const interval = window.setInterval(() => {
      pushHistory(simData);
    }, 2000);
    return () => window.clearInterval(interval);
  }, [isSimulation, simData, pushHistory]);

  const handleSimUpdate = (
    nextSoil: number,
    nextTemp: number,
    nextHum: number,
    manualPump?: boolean,
    manualFan?: boolean
  ) => {
    const evaluated = evaluateSimulatedAutomation(
      nextSoil,
      nextTemp,
      nextHum,
      simData.pumpON,
      simData.fanON
    );
    if (manualPump !== undefined) evaluated.pumpON = manualPump;
    if (manualFan !== undefined) evaluated.fanON = manualFan;

    setSimData(evaluated);
    setLastReceivedAt(Date.now());
    recordTransitions(evaluated, 'simulation');
  };

  const effectiveHardwareData: FarmSensorPayload | null = hardwareData
    ? tempOverride !== null
      ? {
          ...hardwareData,
          temperature: tempOverride,
          fanON:
            tempOverride >= FARM_CONSTANTS.FAN_ON_TEMP
              ? true
              : tempOverride <= FARM_CONSTANTS.FAN_OFF_TEMP
              ? false
              : hardwareData.fanON,
        }
      : hardwareData
    : null;

  const activeData = isSimulation ? simData : effectiveHardwareData;
  const isOnline = isSimulation
    ? true
    : connectionStatus === 'connected' && !isStale && Boolean(hardwareData?.deviceOnline);

  return (
    <div className="min-h-screen bg-[#0b1310] text-zinc-100 flex flex-col">
      {/* Top Header */}
      <header className="border-b border-emerald-950/80 bg-[#0e1814]/90 backdrop-blur px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-emerald-500/15 border border-emerald-600/40">
            <Sprout className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h1 className="text-base sm:text-lg font-bold tracking-tight text-zinc-100">
              Smart Farming
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              if (connectionStatus === 'connected' || connectionStatus === 'connecting') {
                wsManagerRef.current?.disconnect();
              } else {
                setIsSimulation(false);
                wsManagerRef.current?.connect('192.168.4.1');
              }
            }}
            title={lastError || 'Click to connect/disconnect ESP32 (192.168.4.1:81)'}
            className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              isOnline && !isSimulation
                ? 'bg-emerald-500/15 text-emerald-300 border-emerald-600/40 hover:bg-emerald-500/25'
                : connectionStatus === 'connecting'
                ? 'bg-sky-500/15 text-sky-300 border-sky-600/40 hover:bg-sky-500/25'
                : 'bg-zinc-800 text-zinc-300 border-zinc-600 hover:bg-zinc-700'
            }`}
          >
            {isSimulation
              ? 'ESP32 Disconnected'
              : isOnline
              ? 'ESP32 Connected'
              : connectionStatus === 'connecting'
              ? 'Connecting...'
              : 'ESP32 Disconnected'}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsSimulation((prev) => !prev);
              prevStateRef.current = {};
            }}
            className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer ${
              isSimulation
                ? 'bg-amber-500/20 text-amber-300 border-amber-600/50 hover:bg-amber-500/30'
                : 'bg-zinc-800/80 text-zinc-300 border-zinc-700 hover:bg-zinc-700'
            }`}
          >
            {isSimulation ? 'SIMULATION MODE: ON' : 'Simulation'}
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 p-4 sm:p-6 max-w-[1600px] w-full mx-auto space-y-5">
        {/* Status Cards */}
        <SensorStatusCards
          data={activeData}
          connectionStatus={connectionStatus}
          isSimulation={isSimulation}
          isStale={isStale}
          lastReceivedAt={lastReceivedAt}
          onTempClick={() => setIsTempModalOpen(true)}
        />

        {/* Centerpiece: 3D Farm (+ Simulation Controls when active) */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
          <div className={`${isSimulation ? 'xl:col-span-8' : 'xl:col-span-12'} h-[460px] sm:h-[520px]`}>
            <FarmScene3D data={activeData} isOnline={isOnline} />
          </div>

          {isSimulation && (
            <div className="xl:col-span-4 flex flex-col gap-4">
              <SimulationControls
                isSimulation={isSimulation}
                onToggleSimulation={(enabled) => {
                  setIsSimulation(enabled);
                  prevStateRef.current = {};
                }}
                simSoilRaw={simSoilRaw}
                simTemp={simTemp}
                simHumidity={simHumidity}
                simPumpON={simData.pumpON}
                simFanON={simData.fanON}
                onChangeSoil={(val) => {
                  setSimSoilRaw(val);
                  handleSimUpdate(val, simTemp, simHumidity);
                }}
                onChangeTemp={(val) => {
                  setSimTemp(val);
                  handleSimUpdate(simSoilRaw, val, simHumidity);
                }}
                onChangeHumidity={(val) => {
                  setSimHumidity(val);
                  handleSimUpdate(simSoilRaw, simTemp, val);
                }}
                onTogglePumpManual={() =>
                  handleSimUpdate(simSoilRaw, simTemp, simHumidity, !simData.pumpON, undefined)
                }
                onToggleFanManual={() =>
                  handleSimUpdate(simSoilRaw, simTemp, simHumidity, undefined, !simData.fanON)
                }
              />
            </div>
          )}
        </div>

        {/* Live Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <SoilMoistureChart history={history} />
          <TemperatureChart history={history} />
          <HumidityChart history={history} />
        </div>

        {/* Activity Log */}
        <ActivityLog events={events} onClear={() => setEvents([])} />
      </main>

      {/* Manual Temperature Popup Modal */}
      {isTempModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4"
          onClick={() => setIsTempModalOpen(false)}
        >
          <div
            className="w-full max-w-sm rounded-xl border border-emerald-900/60 bg-[#111c17] p-5 relative shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setIsTempModalOpen(false)}
              aria-label="Close temperature modal"
              className="absolute top-3 right-3 p-1 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <h3 className="text-sm font-semibold text-zinc-100 mb-1">
              Manual Temperature Control
            </h3>
            <p className="text-xs text-zinc-400 mb-4">
              {isSimulation
                ? 'Adjusting simulated temperature.'
                : 'Overrides the live sensor temperature on the dashboard and sends the value to the ESP32.'}
            </p>

            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-zinc-300">Temperature</span>
                  <span className="font-bold text-orange-400">
                    {(isSimulation
                      ? simTemp
                      : tempOverride ?? hardwareData?.temperature ?? 26.0
                    ).toFixed(1)}{' '}
                    °C
                  </span>
                </div>
                <input
                  type="range"
                  min={15}
                  max={45}
                  step={0.5}
                  value={
                    isSimulation
                      ? simTemp
                      : tempOverride ?? hardwareData?.temperature ?? 26.0
                  }
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (isSimulation) {
                      setSimTemp(val);
                      handleSimUpdate(simSoilRaw, val, simHumidity);
                    } else {
                      setTempOverride(val);
                      wsManagerRef.current?.sendJson({
                        type: 'tempOverride',
                        temperature: val,
                      });
                    }
                  }}
                  className="w-full accent-orange-400 cursor-pointer"
                />
              </div>

              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    if (isSimulation) {
                      setSimTemp(28.0);
                      handleSimUpdate(simSoilRaw, 28.0, simHumidity);
                    } else {
                      setTempOverride(28.0);
                      wsManagerRef.current?.sendJson({
                        type: 'tempOverride',
                        temperature: 28.0,
                      });
                    }
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-emerald-950/60 hover:bg-emerald-900/70 border border-emerald-700/50 text-emerald-300 text-xs font-medium cursor-pointer"
                >
                  28.0°C (Fan OFF)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (isSimulation) {
                      setSimTemp(34.5);
                      handleSimUpdate(simSoilRaw, 34.5, simHumidity);
                    } else {
                      setTempOverride(34.5);
                      wsManagerRef.current?.sendJson({
                        type: 'tempOverride',
                        temperature: 34.5,
                      });
                    }
                  }}
                  className="flex-1 px-3 py-1.5 rounded-lg bg-red-950/60 hover:bg-red-900/70 border border-red-700/50 text-red-300 text-xs font-medium cursor-pointer"
                >
                  34.5°C (Fan ON)
                </button>
              </div>

              {!isSimulation && tempOverride !== null && (
                <button
                  type="button"
                  onClick={() => {
                    setTempOverride(null);
                    wsManagerRef.current?.sendJson({
                      type: 'tempOverride',
                      temperature: null,
                    });
                  }}
                  className="w-full px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 border border-zinc-700 text-zinc-200 text-xs font-medium cursor-pointer"
                >
                  Reset to Live DHT11 Sensor
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
