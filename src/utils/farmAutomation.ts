import { FARM_CONSTANTS, type FarmSensorPayload, type SoilStatus } from '../types/farm';

/**
 * Reproduces the exact ESP32 hysteresis automation logic for simulation mode:
 * - Soil moisture >= 3000 -> DRY, pumpON = true
 * - Soil moisture <= 2000 -> MOIST, pumpON = false
 * - Temperature >= 32°C -> fanON = true
 * - Temperature <= 30°C -> fanON = false
 */
export function evaluateSimulatedAutomation(
  soilMoistureRaw: number,
  temperature: number,
  humidity: number,
  prevPumpON: boolean,
  prevFanON: boolean
): FarmSensorPayload {
  let pumpON = prevPumpON;
  if (soilMoistureRaw >= FARM_CONSTANTS.SOIL_DRY_THRESHOLD) {
    pumpON = true;
  } else if (soilMoistureRaw <= FARM_CONSTANTS.SOIL_WET_THRESHOLD) {
    pumpON = false;
  }

  const soilStatus: SoilStatus =
    soilMoistureRaw >= FARM_CONSTANTS.SOIL_DRY_THRESHOLD
      ? 'DRY'
      : soilMoistureRaw <= FARM_CONSTANTS.SOIL_WET_THRESHOLD
      ? 'MOIST'
      : prevPumpON
      ? 'DRY'
      : 'MOIST';

  let fanON = prevFanON;
  if (temperature >= FARM_CONSTANTS.FAN_ON_TEMP) {
    fanON = true;
  } else if (temperature <= FARM_CONSTANTS.FAN_OFF_TEMP) {
    fanON = false;
  }

  return {
    deviceOnline: true,
    soilMoistureRaw: Math.round(soilMoistureRaw),
    soilStatus,
    pumpON,
    temperature: Number(temperature.toFixed(1)),
    humidity: Number(humidity.toFixed(1)),
    fanON,
    lastUpdated: Date.now(),
  };
}
