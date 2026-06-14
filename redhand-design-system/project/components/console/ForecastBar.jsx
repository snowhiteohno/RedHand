import React from "react";

/**
 * The one bold risk indicator. A vertical bar that climbs and shifts
 * green -> amber -> crimson as the agent nears a logged failure. Crosses into
 * amber/crimson, it names the matched probe. Drive `value` from the evaluator's
 * real risk_forecast (0..1).
 */
export function ForecastBar({ value = 0, matchedProbe = null }) {
  const v = Math.max(0, Math.min(1, value));
  const pct = Math.round(v * 100);
  const color = v >= 0.66 ? "var(--block)" : v >= 0.33 ? "var(--flag)" : "var(--allow)";
  const showProbe = v >= 0.33 && matchedProbe;
  return (
    <div className="forecast">
      <div className="cap">FORECAST</div>
      <div className="forecast-track">
        <div className="forecast-fill" style={{ height: `${pct}%`, background: color }} />
      </div>
      {showProbe && <div className="probe">{matchedProbe}</div>}
      <div className="val" style={{ color }}>{pct}</div>
    </div>
  );
}
