"use client";

// One bold risk indicator spanning the divide. Rises green -> yellow -> crimson as the agent
// nears a logged failure, and labels the matched probe once it crosses into yellow.

export function ContextForecast({ value, matchedProbe }: { value: number; matchedProbe: string | null }) {
  const pct = Math.round(value * 100);
  const color = value >= 0.66 ? "var(--block)" : value >= 0.33 ? "var(--flag)" : "var(--allow)";
  const showProbe = value >= 0.33 && matchedProbe;

  return (
    <div className="forecast">
      <div className="cap">FORECAST</div>
      <div className="forecast-track">
        <div className="forecast-fill" style={{ height: `${pct}%`, background: color }} />
      </div>
      {showProbe && <div className="probe">{matchedProbe}</div>}
      <div className="val" style={{ color }}>
        {pct}
      </div>
    </div>
  );
}
