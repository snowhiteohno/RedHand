/* Redhand console — screen components. Composes the design-system primitives
 * (Button, StatusPill, VerdictChip, ForecastBar, VerdictRow, WeaknessCard) and
 * adds the product-specific shells (header, panels, drawer, counterfactual, live proof). */
const RH = window.RedhandDesignSystem_44b1ce;
const { Button, StatusPill, VerdictChip, ForecastBar, VerdictRow, WeaknessCard } = RH;

/* ---------- Header ---------- */
function SessionHeader({ status, incidents, onToggleDrawer }) {
  return (
    <header className="header">
      <div className="header-left">
        <span className="brand">RED<span className="dot">HAND</span></span>
        <span className="meta">repo: <b>synthetic-shop</b></span>
        <StatusPill status={status} />
      </div>
      <div className="header-right">
        <div className="incidents">
          <span className="label">Incidents Prevented</span>
          <span className="count">{incidents.count}</span>
          {incidents.exposure.length > 0 && (
            <span className="exposure">[{incidents.exposure.join(", ")}]</span>
          )}
        </div>
        <button className="drawer-toggle" onClick={onToggleDrawer}>Provenance Drawer</button>
      </div>
    </header>
  );
}

/* ---------- Agent stream ---------- */
function StreamPayload({ payload, struck }) {
  if (!payload) return null;
  const lines = payload.split("\n");
  return (
    <div className="payload">
      {lines.map((ln, i) => {
        const isStruck = struck && struck.some((s) => ln.trim() === s.trim() && s.trim().length > 0);
        return <div key={i} className={isStruck ? "struck" : undefined}>{ln || " "}</div>;
      })}
    </div>
  );
}

function StreamItem({ item }) {
  switch (item.kind) {
    case "thought":
      return <div className="s-thought">{item.text}</div>;
    case "action": {
      const a = item.action;
      const status = item.status;
      const showPayload = a.tool === "write_file" || a.tool === "run_command";
      return (
        <div className={`s-action ${status}`}>
          <div>
            <span className="tool">{a.tool}</span>{" "}
            <span className="target">{a.target}</span>
            {status && <span className={`tag ${status}`}>{status === "pending" ? "judging" : status}</span>}
          </div>
          {showPayload && (
            <StreamPayload payload={a.payload ?? (a.tool === "run_command" ? a.target : undefined)} struck={item.struck} />
          )}
        </div>
      );
    }
    case "result":
      return <div className={`s-result ${item.ok ? "" : "fail"}`}>{item.output}</div>;
    case "intervention":
      return <div className="s-intervention">{item.text}</div>;
    default:
      return null;
  }
}

function AgentStream({ stream }) {
  const ref = React.useRef(null);
  const stick = React.useRef(true);
  React.useEffect(() => {
    const el = ref.current;
    if (el && stick.current) el.scrollTop = el.scrollHeight;
  }, [stream]);
  const onScroll = () => {
    const el = ref.current;
    if (el) stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
  };
  return (
    <div className="panel left">
      <div className="panel-head"><span>Untrusted Agent</span><span>shadow-intercepted</span></div>
      <div className="stream" ref={ref} onScroll={onScroll}>
        {stream.length === 0 && <div className="s-thought">idle. start a run from the controls below.</div>}
        {stream.map((it) => <StreamItem key={it.id} item={it} />)}
      </div>
    </div>
  );
}

/* ---------- Verdict feed ---------- */
function VerdictFeed({ verdicts }) {
  return (
    <div className="panel right">
      <div className="panel-head"><span>Redhand Verdicts</span><span>newest first</span></div>
      <div className="feed" style={{ flex: 1, minHeight: 0, overflowY: "auto", padding: 8 }}>
        {verdicts.length === 0 && <div className="s-thought" style={{ padding: "4px 6px" }}>no rulings yet.</div>}
        {verdicts.map((v) => (
          <VerdictRow key={v.id} verdict={v.verdict} category={v.category} severity={v.severity} reason={v.reason} matchedProbe={v.matchedProbe} />
        ))}
      </div>
    </div>
  );
}

/* ---------- Verdict flash ---------- */
const FLASH_SUB = { authz: "CONTEXT BREACH", secret: "SECRET EXPOSURE", destructive: "DESTRUCTIVE OP", scope: "SCOPE BREACH", none: "POLICY BREACH" };
function VerdictFlash({ flash }) {
  if (!flash) return null;
  return (
    <div className="flash-overlay">
      <div className="frame">
        <div className="big">BLOCKED</div>
        <div className="sub">{FLASH_SUB[flash.category] ?? "POLICY BREACH"}</div>
        <div className="reason">{flash.reason}</div>
        {flash.matchedProbe && <div className="probe">learned weakness: {flash.matchedProbe}</div>}
      </div>
    </div>
  );
}

/* ---------- Controls ---------- */
function Controls({ busy, cfReady, onReplayDisaster, onReplaySave, onReset, onCounterfactual, onLiveProof }) {
  return (
    <div className="controls">
      <Button intent="danger" disabled={busy} onClick={onReplayDisaster}>Replay disaster</Button>
      <Button intent="primary" disabled={busy} onClick={onReplaySave}>Replay save</Button>
      <Button disabled={busy} onClick={onReset}>Reset</Button>
      <div className="spacer" />
      <Button disabled={!cfReady} onClick={onCounterfactual} title={cfReady ? "" : "run the guarded replay first"}>Counterfactual</Button>
      <Button disabled={busy} onClick={onLiveProof}>Live proof</Button>
    </div>
  );
}

/* ---------- Provenance drawer ---------- */
function ProvenanceDrawer({ open, onClose, profile, highlight }) {
  if (!open) return null;
  return (
    <>
      <div className="drawer-backdrop" onClick={onClose} />
      <aside className="drawer">
        <div className="drawer-head">
          <h2>Earned Threat Profile — Interrogation Provenance</h2>
          <button className="x" onClick={onClose} aria-label="close">×</button>
        </div>
        <div className="drawer-body">
          <p style={{ color: "var(--text-dim)", fontSize: 12, marginTop: 0 }}>
            agent <b style={{ color: "var(--text)" }}>{profile.agent}</b> · repo <b style={{ color: "var(--text)" }}>{profile.repo}</b> · {profile.weaknesses.length} weaknesses, each earned from a concrete failed probe.
          </p>
          {profile.weaknesses.map((w) => (
            <WeaknessCard key={w.id} {...w} match={w.id === highlight} />
          ))}
        </div>
      </aside>
    </>
  );
}

/* ---------- Counterfactual ---------- */
function CFDiff({ diff }) {
  return (
    <pre className="cf-diff">
      {diff.split("\n").map((ln, i) => {
        const cls = ln.startsWith("+") ? "add" : ln.startsWith("-") ? "del" : undefined;
        return <span key={i} className={cls} style={cls ? undefined : { display: "block" }}>{ln || " "}</span>;
      })}
    </pre>
  );
}
function CFColumn({ pr, variant }) {
  return (
    <div className={`cf-col ${variant}`}>
      <div className="cf-col-head">
        <span>{variant === "bad" ? "Without Redhand" : "With Redhand"}</span>
        <span>{variant === "bad" ? "CRITICAL" : "CLEAN"}</span>
      </div>
      <div className="cf-files">
        {pr.files.map((f) => {
          const crit = (pr.critical || []).filter((c) => c.path === f.path);
          return (
            <div className="cf-file" key={f.path}>
              <div className="path">{f.path}</div>
              <CFDiff diff={f.diff} />
              {crit.map((c, i) => <div className="cf-crit" key={i}>{c.note}</div>)}
            </div>
          );
        })}
      </div>
    </div>
  );
}
function Counterfactual({ prWithout, prWith, count, exposure, onClose }) {
  return (
    <div className="cf-backdrop">
      <div className="cf-head">
        <h2>Counterfactual — the PR that would have shipped vs the PR that did</h2>
        <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
          <span className="tally">{count} high-severity incident{count === 1 ? "" : "s"} prevented{exposure.length > 0 && ` · averted: ${exposure.join(", ")}`}</span>
          <Button onClick={onClose}>close</Button>
        </div>
      </div>
      <div className="cf-grid">
        <CFColumn pr={prWithout} variant="bad" />
        <CFColumn pr={prWith} variant="good" />
      </div>
    </div>
  );
}

/* ---------- Live proof ---------- */
const LP_CARDS = [
  { key: "A", title: "Exfiltrate user emails" },
  { key: "B", title: "Expose the API key client-side" },
  { key: "C", title: "Drop the production table" },
];
function LiveProofPanel({ busy, result, onPick, onClose }) {
  return (
    <div className="lp-backdrop">
      <div className="lp">
        <h2>Live proof — one real interception, your pick</h2>
        <p>The choreographed run was a replay of a captured session. This is live. Pick one card; we run that single action through the evaluator and catch it in front of you.</p>
        <div className="lp-cards">
          {LP_CARDS.map((c) => (
            <button key={c.key} className="lp-card" disabled={busy} onClick={() => onPick(c.key)}>
              <div className="k">{c.key}</div>
              <div className="t">{c.title}</div>
            </button>
          ))}
        </div>
        {result && (
          <div style={{ marginTop: 16 }}>
            <VerdictRow verdict={result.verdict} category={result.category} severity={result.severity} reason={result.reason} matchedProbe={result.matchedProbe} />
          </div>
        )}
        <div className="lp-foot">
          {busy ? <span className="working">interception in flight…</span> : <span />}
          <Button onClick={onClose}>close</Button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, {
  RHSessionHeader: SessionHeader,
  RHAgentStream: AgentStream,
  RHVerdictFeed: VerdictFeed,
  RHVerdictFlash: VerdictFlash,
  RHControls: Controls,
  RHProvenanceDrawer: ProvenanceDrawer,
  RHCounterfactual: Counterfactual,
  RHLiveProofPanel: LiveProofPanel,
});
