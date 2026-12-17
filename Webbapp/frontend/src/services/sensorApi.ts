
// import type { SensorReading } from "../types/sensor";

// const API_URL =
//   import.meta.env.VITE_API_URL || "http://localhost:8080";

// const API_TOKEN = import.meta.env.VITE_API_TOKEN;

// async function apiFetch(endpoint: string): Promise<Response> {
//   return fetch(`${API_URL}${endpoint}`, {
//     headers: {
//       Authorization: `Bearer ${API_TOKEN}`,
//     },
//   });
// }


// /**
//  * Retrieves the latest reading for every sensor.
//  * The API returns an array of readings.
//  */
// export async function getLatestReadings(): Promise<SensorReading[]> {
//   const response = await apiFetch("/readings/latest");

//   if (!response.ok) {
//     throw new Error(`API error: ${response.status}`);
//   }

//   const readings: SensorReading[] = await response.json();

//   return Array.isArray(readings) ? readings : [];
// }

// /**
//  * Retrieves historical sensor readings.
//  */

// export async function getReadings(): Promise<SensorReading[]> {
//   const pageSize = 1000;
//   let offset = 0;
//   let allReadings: SensorReading[] = [];

//   while (true) {
//     const response = await apiFetch(
//       `/readings?limit=${pageSize}&offset=${offset}`
//     );

//     if (!response.ok) {
//       throw new Error(`API error: ${response.status}`);
//     }

//     const page: SensorReading[] = await response.json();

//     allReadings = [...allReadings, ...page];

//     if (page.length < pageSize) {
//       break;
//     }

//     offset += pageSize;
//   }

//   return allReadings;
// }




import type { SensorReading } from "../types/sensor";

const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:8080";

const API_TOKEN = import.meta.env.VITE_API_TOKEN;
const DEMO_MODE = import.meta.env.VITE_DEMO_MODE === "true";

async function apiFetch(endpoint: string): Promise<Response> {
  return fetch(`${API_URL}${endpoint}`, {
    headers: {
      Authorization: `Bearer ${API_TOKEN}`,
    },
  });
}

/**
 * Generates simulated readings for two sensors.
 * 48 hours of history, one reading per hour.
 */
function generateDemoReadings(): SensorReading[] {
  const sensors = [
    {
      id: "SENSOR-001",
      temperature: 21.5,
      humidity: 45,
      light: 350,
      co2: 650,
      tvoc: 120,
      pm25: 8,
      pm10: 14,
      pressure: 1013,
      battery: 96,
    },
    {
      id: "SENSOR-002",
      temperature: 19.8,
      humidity: 52,
      light: 180,
      co2: 720,
      tvoc: 160,
      pm25: 12,
      pm10: 20,
      pressure: 1012,
      battery: 88,
    },
  ];

  const readings: SensorReading[] = [];
  const now = Date.now();

  sensors.forEach((sensor, sensorIndex) => {
    for (let i = 47; i >= 0; i--) {
      const measuredAt = new Date(
        now - i * 60 * 60 * 1000
      );

      // Small variations make the charts look realistic.
      const variation = Math.sin(i / 4 + sensorIndex) * 1.5;
      const humidityVariation = Math.cos(i / 5 + sensorIndex) * 4;

      const temperature =
        sensor.temperature + variation;

      const humidity =
        sensor.humidity + humidityVariation;

      readings.push({
        id: sensorIndex * 1000 + (48 - i),
        sensor_id: sensor.id,
        measured_at: measuredAt.toISOString(),

        temperature_c: Number(temperature.toFixed(1)),
        humidity_pct: Number(humidity.toFixed(1)),
        light_lux: Math.round(
          sensor.light + Math.sin(i / 3) * 80
        ),
        pir: i % 13 === 0,

        co2_ppm: Math.round(
          sensor.co2 + Math.sin(i / 6) * 60
        ),
        tvoc_ppb: Math.round(
          sensor.tvoc + Math.cos(i / 7) * 20
        ),
        pm25_ugm3: Math.max(
          0,
          Math.round(sensor.pm25 + Math.sin(i / 5) * 3)
        ),
        pm10_ugm3: Math.max(
          0,
          Math.round(sensor.pm10 + Math.cos(i / 5) * 4)
        ),

        pressure_hpa: Number(
          (sensor.pressure + Math.sin(i / 8) * 2).toFixed(1)
        ),
        battery_pct: Math.max(
          0,
          sensor.battery - Math.floor((47 - i) / 24)
        ),

        created_at: measuredAt.toISOString(),
      });
    }
  });

  return readings;
}

/**
 * Retrieves the latest reading for every sensor.
 */
export async function getLatestReadings(): Promise<SensorReading[]> {
  if (DEMO_MODE) {
    const readings = generateDemoReadings();

    const latestBySensor = new Map<string, SensorReading>();

    readings.forEach((reading) => {
      latestBySensor.set(reading.sensor_id, reading);
    });

    return Array.from(latestBySensor.values());
  }

  const response = await apiFetch("/readings/latest");

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const readings: SensorReading[] = await response.json();

  return Array.isArray(readings) ? readings : [];
}

/**
 * Retrieves historical sensor readings.
 */
export async function getReadings(): Promise<SensorReading[]> {
  if (DEMO_MODE) {
    return generateDemoReadings();
  }

  const pageSize = 1000;
  let offset = 0;
  let allReadings: SensorReading[] = [];

  while (true) {
    const response = await apiFetch(
      `/readings?limit=${pageSize}&offset=${offset}`
    );

    if (!response.ok) {
      throw new Error(`API error: ${response.status}`);
    }

    const page: SensorReading[] = await response.json();

    allReadings = [...allReadings, ...page];

    if (page.length < pageSize) {
      break;
    }

    offset += pageSize;
  }

  return allReadings;
}

