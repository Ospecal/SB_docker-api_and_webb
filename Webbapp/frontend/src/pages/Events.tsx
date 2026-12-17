

import { useMemo, useState } from "react";
import { useEvents } from "../hooks/useEvents";
import type {
  SensorEventType,
} from "../types/device";

const eventLabels: Record<SensorEventType, string> = {
  device_offline: "Device offline",
  low_battery: "Low battery",
  critical_battery: "Critical battery",
  high_temperature: "High temperature",
  high_co2: "High CO₂",
  high_tvoc: "High TVOC",
  motion_detected: "Motion detected",
};

function Events() {
  const { events, loading, error, clearEvents } = useEvents();

  const [selectedSeverity, setSelectedSeverity] =
    useState("all");

  const [selectedSensor, setSelectedSensor] =
    useState("all");

  const availableSensors = useMemo(
    () => [...new Set(events.map((event) => event.sensor_id))],
    [events]
  );

  const filteredEvents = events.filter((event) => {
    const matchesSeverity =
      selectedSeverity === "all" ||
      event.severity === selectedSeverity;

    const matchesSensor =
      selectedSensor === "all" ||
      event.sensor_id === selectedSensor;

    return matchesSeverity && matchesSensor;
  });

  const criticalCount = events.filter(
    (event) => event.severity === "critical"
  ).length;

  const warningCount = events.filter(
    (event) => event.severity === "warning"
  ).length;

  const infoCount = events.filter(
    (event) => event.severity === "info"
  ).length;

  return (
    <main className="events-page">

      <div className="events-intro">
        <div>
          <p className="eyebrow">MONITORING ACTIVITY</p>
          <h1>Events</h1>
          <p className="events-description">
            Review alerts and activity detected by your sensors.
          </p>
        </div>

        <button
          className="clear-events-button"
          onClick={clearEvents}
          disabled={events.length === 0}
        >
          Clear history
        </button>
      </div>

      <section className="event-summary-grid">

        <article className="event-summary-card">
          <span>Total events</span>
          <strong>{events.length}</strong>
        </article>

        <article className="event-summary-card">
          <span>Critical</span>
          <strong className="status-offline">
            {criticalCount}
          </strong>
        </article>

        <article className="event-summary-card">
          <span>Warnings</span>
          <strong className="status-warning">
            {warningCount}
          </strong>
        </article>

        <article className="event-summary-card">
          <span>Information</span>
          <strong>{infoCount}</strong>
        </article>

      </section>

      <section className="event-filters">

        <div>
          <label htmlFor="severity-filter">
            Severity
          </label>

          <select
            id="severity-filter"
            value={selectedSeverity}
            onChange={(event) =>
              setSelectedSeverity(event.target.value)
            }
          >
            <option value="all">All severities</option>
            <option value="critical">Critical</option>
            <option value="warning">Warning</option>
            <option value="info">Information</option>
          </select>
        </div>

        <div>
          <label htmlFor="sensor-filter">
            Sensor
          </label>

          <select
            id="sensor-filter"
            value={selectedSensor}
            onChange={(event) =>
              setSelectedSensor(event.target.value)
            }
          >
            <option value="all">All sensors</option>

            {availableSensors.map((sensor) => (
              <option key={sensor} value={sensor}>
                {sensor}
              </option>
            ))}
          </select>
        </div>

      </section>

      {loading && (
        <p className="events-message">
          Loading sensor events...
        </p>
      )}

      {error && (
        <p className="events-error">
          Could not connect to sensor API: {error}
        </p>
      )}

      {!loading && filteredEvents.length === 0 && (
        <div className="events-empty">
          <h2>No events found</h2>
          <p>
            Events will appear here when sensor activity
            triggers an alert.
          </p>
        </div>
      )}

      {!loading && filteredEvents.length > 0 && (
        <section className="events-list">

          {filteredEvents.map((event) => (
            <article
              className="event-card"
              key={event.id}
            >

              <div
                className={`event-indicator ${event.severity}`}
              />

              <div className="event-content">

                <div className="event-card-heading">
                  <h3>{eventLabels[event.type]}</h3>

                  <span
                    className={`event-severity ${event.severity}`}
                  >
                    {event.severity}
                  </span>
                </div>

                <p>{event.message}</p>

                <div className="event-metadata">
                  <span>{event.sensor_id}</span>

                  <span>
                    {new Date(
                      event.occurred_at
                    ).toLocaleString()}
                  </span>
                </div>

              </div>

            </article>
          ))}

        </section>
      )}

      <p className="events-footer">
        Event detection runs every 10 seconds.
      </p>

    </main>
  );
}

export default Events;
