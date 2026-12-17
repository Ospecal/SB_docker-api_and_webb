

import type { SensorReading } from "./sensor";

export interface SensorDevice {
  sensor_id: string;
  latest_reading: SensorReading;
  last_seen: Date;
  is_online: boolean;
}

export type EventSeverity = "info" | "warning" | "critical";

export type SensorEventType =
  | "device_offline"
  | "low_battery"
  | "critical_battery"
  | "high_temperature"
  | "high_co2"
  | "high_tvoc"
  | "motion_detected";

export interface SensorEvent {
  id: string;
  sensor_id: string;
  type: SensorEventType;
  severity: EventSeverity;
  message: string;
  occurred_at: string;
}

