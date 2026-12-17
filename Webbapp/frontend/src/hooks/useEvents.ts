

import { useEffect, useRef, useState } from "react";
import { useLatestReading } from "./useLatestReading";
import type {
  SensorEvent,
  SensorEventType,
} from "../types/device";

const STORAGE_KEY = "sensor-monitor-events";
const OFFLINE_THRESHOLD = 60 * 1000;

type Conditions = Record<SensorEventType, boolean>;

function getConditions(reading: {
  temperature_c: number | null;
  battery_pct: number | null;
  co2_ppm: number | null;
  tvoc_ppb: number | null;
  pir: boolean | null;
}, isOnline: boolean): Conditions {
  return {
    device_offline: !isOnline,
    low_battery:
      reading.battery_pct !== null &&
      reading.battery_pct < 20 &&
      reading.battery_pct >= 10,
    critical_battery:
      reading.battery_pct !== null &&
      reading.battery_pct < 10,
    high_temperature:
      reading.temperature_c !== null &&
      reading.temperature_c > 30,
    high_co2:
      reading.co2_ppm !== null &&
      reading.co2_ppm > 1000,
    high_tvoc:
      reading.tvoc_ppb !== null &&
      reading.tvoc_ppb > 500,
    motion_detected: reading.pir === true,
  };
}

const eventDetails: Record<
  SensorEventType,
  { severity: SensorEvent["severity"]; message: string }
> = {
  device_offline: {
    severity: "critical",
    message: "Device has stopped communicating.",
  },
  low_battery: {
    severity: "warning",
    message: "Battery level is below 20%.",
  },
  critical_battery: {
    severity: "critical",
    message: "Battery level is below 10%.",
  },
  high_temperature: {
    severity: "warning",
    message: "Temperature has exceeded 30 °C.",
  },
  high_co2: {
    severity: "warning",
    message: "CO₂ concentration has exceeded 1000 ppm.",
  },
  high_tvoc: {
    severity: "warning",
    message: "TVOC concentration has exceeded 500 ppb.",
  },
  motion_detected: {
    severity: "info",
    message: "Motion has been detected.",
  },
};

function loadEvents(): SensorEvent[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) as SensorEvent[] : [];
  } catch {
    return [];
  }
}

export function useEvents() {
  const { readings, loading, error } = useLatestReading();

  const [events, setEvents] = useState<SensorEvent[]>(loadEvents);

  const previousConditions = useRef<
    Map<string, Conditions>
  >(new Map());

  useEffect(() => {
    const newEvents: SensorEvent[] = [];

    for (const reading of readings) {
      const timestamp = new Date(reading.measured_at).getTime();

      const isOnline =
        Number.isFinite(timestamp) &&
        Date.now() - timestamp <= OFFLINE_THRESHOLD;

      const currentConditions = getConditions(
        reading,
        isOnline
      );

      const previous =
        previousConditions.current.get(reading.sensor_id);

      if (previous) {
        for (const type of Object.keys(
          currentConditions
        ) as SensorEventType[]) {

          if (
            currentConditions[type] &&
            !previous[type]
          ) {
            const details = eventDetails[type];

            newEvents.push({
              id: `${reading.sensor_id}-${type}-${reading.id}`,
              sensor_id: reading.sensor_id,
              type,
              severity: details.severity,
              message: details.message,
              occurred_at: new Date().toISOString(),
            });
          }
        }
      }

      previousConditions.current.set(
        reading.sensor_id,
        currentConditions
      );
    }

    if (newEvents.length > 0) {
      setEvents((current) => [
        ...newEvents,
        ...current,
      ].slice(0, 200));
    }
  }, [readings]);

  useEffect(() => {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(events)
    );
  }, [events]);

  function clearEvents() {
    setEvents([]);
  }

  return {
    events,
    loading,
    error,
    clearEvents,
  };
}
