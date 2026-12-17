

import { useLatestReading } from "../hooks/useLatestReading";
import type { SensorDevice } from "../types/device";

const OFFLINE_THRESHOLD = 60 * 1000;

function getDeviceStatus(measuredAt: string): boolean {
  const timestamp = new Date(measuredAt).getTime();

  return (
    Number.isFinite(timestamp) &&
    Date.now() - timestamp <= OFFLINE_THRESHOLD
  );
}

function Devices() {
  const { readings, loading, error } = useLatestReading();

  const devices: SensorDevice[] = readings.map((reading) => ({
    sensor_id: reading.sensor_id,
    latest_reading: reading,
    last_seen: new Date(reading.measured_at),
    is_online: getDeviceStatus(reading.measured_at),
  }));

  const onlineDevices = devices.filter(
    (device) => device.is_online
  ).length;

  const offlineDevices = devices.length - onlineDevices;

  return (
    <main className="devices-page">

      <div className="devices-intro">
        <div>
          <p className="eyebrow">DEVICE MANAGEMENT</p>
          <h1>Devices</h1>
          <p className="devices-description">
            Monitor your registered environmental sensors.
          </p>
        </div>

        <div className="devices-count">
          <strong>{devices.length}</strong>
          <span>Registered devices</span>
        </div>
      </div>

      <section className="device-summary-grid">

        <article className="device-summary-card">
          <span>Registered devices</span>
          <strong>{devices.length}</strong>
        </article>

        <article className="device-summary-card">
          <span>Online</span>
          <strong className="status-online">
            {onlineDevices}
          </strong>
        </article>

        <article className="device-summary-card">
          <span>Offline</span>
          <strong className="status-offline">
            {offlineDevices}
          </strong>
        </article>

      </section>

      {loading && (
        <p className="devices-message">
          Loading devices...
        </p>
      )}

      {error && (
        <p className="devices-error">
          Could not load devices: {error}
        </p>
      )}

      {!loading && !error && devices.length === 0 && (
        <p className="devices-message">
          No registered sensors found.
        </p>
      )}

      {!loading && !error && devices.length > 0 && (
        <section className="devices-grid">

          {devices.map((device) => {
            const reading = device.latest_reading;

            return (
              <article
                className="device-card"
                key={device.sensor_id}
              >

                <div className="device-card-header">
                  <div>
                    <p className="eyebrow">ENVIRONMENTAL SENSOR</p>
                    <h2>{device.sensor_id}</h2>
                  </div>

                  <span
                    className={`device-status ${
                      device.is_online ? "online" : "offline"
                    }`}
                  >
                    {device.is_online ? "Online" : "Offline"}
                  </span>
                </div>

                <div className="device-measurements">

                  <div>
                    <span>Temperature</span>
                    <strong>
                      {reading.temperature_c?.toFixed(1) ?? "--"} °C
                    </strong>
                  </div>

                  <div>
                    <span>Humidity</span>
                    <strong>
                      {reading.humidity_pct?.toFixed(1) ?? "--"} %
                    </strong>
                  </div>

                  <div>
                    <span>Battery</span>
                    <strong>
                      {reading.battery_pct?.toFixed(0) ?? "--"} %
                    </strong>
                  </div>

                  <div>
                    <span>CO₂</span>
                    <strong>
                      {reading.co2_ppm?.toFixed(0) ?? "--"} ppm
                    </strong>
                  </div>

                  <div>
                    <span>TVOC</span>
                    <strong>
                      {reading.tvoc_ppb?.toFixed(0) ?? "--"} ppb
                    </strong>
                  </div>

                  <div>
                    <span>Pressure</span>
                    <strong>
                      {reading.pressure_hpa?.toFixed(1) ?? "--"} hPa
                    </strong>
                  </div>

                </div>

                <div className="device-card-footer">
                  <span>Last communication</span>
                  <strong>
                    {device.last_seen.toLocaleString()}
                  </strong>
                </div>

              </article>
            );
          })}

        </section>
      )}

      <p className="devices-footer">
        Device information refreshes every 10 seconds.
      </p>

    </main>
  );
}

export default Devices;

