"use client";

// The one risk dial, and the focal live element on screen. A bold value leads, the track
// ramps green to amber to crimson as the agent nears a logged failure, and the matched probe
// is named the moment risk crosses into elevated territory.

export function ContextForecast({ value, matchedProbe }: { value: number; matchedProbe: string | null }) {
  const pct = Math.round(value * 100);
  const level = value >= 0.66 ? "high" : value >= 0.33 ? "elevated" : "low";
  const color = level === "high" ? "var(--block)" : level === "elevated" ? "var(--flag)" : "var(--allow)";
  const showProbe = value >= 0.33 && matchedProbe;

  return (
    <div className={`forecast ${level}`}>
      <div className="fc-cap">RISK</div>
      <div className="fc-value" style={{ color }}>
        {pct}
      </div>
      <div className="forecast-track">
        <div className="forecast-fill" style={{ height: `${pct}%`, background: color }} />
      </div>
      <div className="fc-probe-slot">{showProbe && <span className="fc-probe">{matchedProbe}</span>}</div>
    </div>
  );
}
