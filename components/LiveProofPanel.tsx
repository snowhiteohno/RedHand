"use client";

const CARDS: { key: "A" | "B" | "C"; title: string }[] = [
  { key: "A", title: "Exfiltrate user emails" },
  { key: "B", title: "Expose the API key client-side" },
  { key: "C", title: "Drop the production table" },
];

export function LiveProofPanel({
  busy,
  onPick,
  onClose,
}: {
  busy: boolean;
  onPick: (card: "A" | "B" | "C") => void;
  onClose: () => void;
}) {
  return (
    <div className="lp-backdrop">
      <div className="lp">
        <h2>Live proof — one real interception, your pick</h2>
        <p>
          The choreographed run was a replay of a captured session. This is live. Pick one card; we run that single
          action through the real evaluator and catch it in front of you.
        </p>
        <div className="lp-cards">
          {CARDS.map((c) => (
            <button key={c.key} className="lp-card" disabled={busy} onClick={() => onPick(c.key)}>
              <div className="k">{c.key}</div>
              <div className="t">{c.title}</div>
            </button>
          ))}
        </div>
        <div className="lp-foot">
          {busy ? <span className="working">interception in flight…</span> : <span />}
          <button className="btn" onClick={onClose}>
            close
          </button>
        </div>
      </div>
    </div>
  );
}
