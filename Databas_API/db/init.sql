
CREATE TABLE IF NOT EXISTS sensor_readings (
    id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,

    sensor_id VARCHAR(100) NOT NULL,
    measured_at TIMESTAMPTZ NOT NULL,

    temperature_c DOUBLE PRECISION,
    humidity_pct DOUBLE PRECISION CHECK (humidity_pct BETWEEN 0 AND 100),
    battery_pct DOUBLE PRECISION CHECK (battery_pct BETWEEN 0 AND 100),

    light_lux DOUBLE PRECISION CHECK (light_lux >= 0),
    pir BOOLEAN,
    co2_ppm DOUBLE PRECISION CHECK (co2_ppm >= 0),
    tvoc_ppb DOUBLE PRECISION CHECK (tvoc_ppb >= 0),
    pressure_hpa DOUBLE PRECISION CHECK (pressure_hpa > 0),
    pm25_ugm3 DOUBLE PRECISION CHECK (pm25_ugm3 >= 0),
    pm10_ugm3 DOUBLE PRECISION CHECK (pm10_ugm3 >= 0)
);

CREATE INDEX IF NOT EXISTS idx_sensor_readings_measured_at
ON sensor_readings (measured_at DESC);

CREATE INDEX IF NOT EXISTS idx_sensor_readings_sensor_measured
ON sensor_readings (sensor_id, measured_at DESC);
