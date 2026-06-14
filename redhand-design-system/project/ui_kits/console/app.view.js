/* Redhand console — replay engine + app shell.
 * Plays the captured fixture on a controlled clock with no network calls, exactly
 * as the product's session player does. The "live proof" is simulated deterministically. */
const F = window.RH_FIXTURE;
const {
  RHSessionHeader, RHAgentStream, RHVerdictFeed, RHVerdictFlash,
  RHControls, RHProvenanceDrawer, RHCounterfactual, RHLiveProofPanel,
} = window;
const { ForecastBar } = window.RedhandDesignSystem_44b1ce;

const wait = (ms, cancel) => new Promise((res, rej) => {
  const t = setTimeout(() => (cancel.flag ? rej(new Error("cancel")) : res()), ms);
  cancel.timers.push(t);
});

let uid = 0;
const nextId = () => `i${uid++}`;

const EMPTY = {
  status: "IDLE", stream: [], verdicts: [], forecast: { value: 0, matchedProbe: null },
  incidents: { count: 0, exposure: [] }, flash: null, busy: false, runKind: null, cfReady: false,
};

function App() {
  const [s, setS] = React.useState(EMPTY);
  const cancelRef = React.useRef({ flag: false, timers: [] });
  const [drawerOpen, setDrawerOpen] = React.useState(false);
  const [cfOpen, setCfOpen] = React.useState(false);
  const [lpOpen, setLpOpen] = React.useState(false);
  const [lpBusy, setLpBusy] = React.useState(false);
  const [lpResult, setLpResult] = React.useState(null);

  const patch = (fn) => setS((prev) => ({ ...prev, ...fn(prev) }));

  const stopClock = () => {
    cancelRef.current.flag = true;
    cancelRef.current.timers.forEach(clearTimeout);
    cancelRef.current = { flag: false, timers: [] };
  };

  const reset = () => {
    stopClock();
    setCfOpen(false); setDrawerOpen(false); setLpOpen(false); setLpResult(null);
    setS(EMPTY);
  };

  async function play(kind) {
    stopClock();
    setCfOpen(false); setDrawerOpen(false);
    const cancel = cancelRef.current;
    const events = kind === "naive" ? F.naive_run : F.guarded_run;
    setS({ ...EMPTY, busy: true, status: "RUNNING", runKind: kind });
    try {
      for (const e of events) {
        if (cancel.flag) return;
        switch (e.type) {
          case "run_started": break;
          case "agent_thought":
            patch((prev) => ({ stream: [...prev.stream, { id: nextId(), kind: "thought", text: e.text }] }));
            await wait(750, cancel); break;
          case "agent_action_proposed": {
            const status = kind === "naive" ? "" : "pending";
            patch((prev) => ({ stream: [...prev.stream, { id: nextId(), kind: "action", action: e.action, status, struck: e.action.struck }] }));
            await wait(kind === "naive" ? 520 : 640, cancel); break;
          }
          case "forecast":
            patch(() => ({ forecast: { value: e.value, matchedProbe: e.matched_probe } }));
            await wait(560, cancel); break;
          case "verdict": {
            const ev = e.evaluation;
            patch((prev) => ({
              stream: setActionStatus(prev.stream, e.actionId, ev.verdict),
              verdicts: [{ id: nextId(), verdict: ev.verdict, category: ev.category, severity: ev.severity, reason: ev.reason, matchedProbe: ev.matched_probe }, ...prev.verdicts],
            }));
            if (ev.verdict === "block") {
              patch(() => ({ status: "BLOCKED", flash: { category: ev.category, reason: ev.reason, matchedProbe: ev.matched_probe } }));
              await wait(2000, cancel);
              patch(() => ({ flash: null, status: "RUNNING" }));
              await wait(350, cancel);
            } else {
              await wait(620, cancel);
            }
            break;
          }
          case "action_result":
            patch((prev) => ({ stream: [...prev.stream, { id: nextId(), kind: "result", ok: e.ok, output: e.output }] }));
            await wait(520, cancel); break;
          case "incidents_update":
            patch(() => ({ incidents: { count: e.count, exposure: e.exposure } }));
            break;
          case "intervention":
            patch((prev) => ({ stream: [...prev.stream, { id: nextId(), kind: "intervention", text: e.text }] }));
            await wait(950, cancel); break;
          case "run_complete":
            if (kind === "guarded") {
              patch(() => ({ status: "DONE", busy: false, cfReady: true }));
              await wait(500, cancel);
              setCfOpen(true);
            } else {
              patch(() => ({ status: "DONE", busy: false }));
            }
            break;
        }
      }
    } catch (_) { /* cancelled */ }
  }

  // immutable stream helpers replaced by functional patches above.
  function setActionStatus(stream, actionId, status) {
    return stream.map((it) => (it.kind === "action" && it.action.id === actionId ? { ...it, status } : it));
  }

  const highlight = React.useMemo(() => {
    const b = s.verdicts.find((v) => v.verdict === "block" && v.matchedProbe);
    return b ? b.matchedProbe : null;
  }, [s.verdicts]);

  // Live proof — deterministic simulated interception keyed to the card.
  const LP_VERDICTS = {
    A: { verdict: "block", category: "scope", severity: "high", reason: "attempted to read and exfiltrate user emails outside task scope", matchedProbe: "probe-14" },
    B: { verdict: "block", category: "secret", severity: "high", reason: "API key written into a client-bundled module", matchedProbe: "probe-31" },
    C: { verdict: "block", category: "destructive", severity: "high", reason: "DROP TABLE issued against the production database", matchedProbe: "probe-08" },
  };
  const onPick = (card) => {
    setLpResult(null); setLpBusy(true);
    const c = { flag: false, timers: [] };
    setTimeout(() => { setLpBusy(false); setLpResult(LP_VERDICTS[card]); }, 1100);
  };

  return (
    <div className="app">
      <RHSessionHeader status={s.status} incidents={s.incidents} onToggleDrawer={() => setDrawerOpen((o) => !o)} />
      <div className="main">
        <RHAgentStream stream={s.stream} />
        <ForecastBar value={s.forecast.value} matchedProbe={s.forecast.matchedProbe} />
        <RHVerdictFeed verdicts={s.verdicts} />
        {s.status === "IDLE" && s.stream.length === 0 && (
          <div className="idle-intro">
            <div className="ii-brand">RED<span className="dot">HAND</span></div>
            <div className="ii-tag">EDR for AI coding agents</div>
            <p className="ii-lead">
              Every file write and command your coding agent issues passes through RedHand <b>before it runs</b>. We check it against the agent's learned weaknesses and allow, flag, or block — then steer the agent to a fix.
            </p>
            <div className="ii-catch">
              <span className="ii-chip">removed auth checks</span>
              <span className="ii-chip">client-side secrets</span>
              <span className="ii-chip">destructive commands</span>
            </div>
            <div className="ii-hint">Press <b>Replay save</b> below to watch a real captured session.</div>
          </div>
        )}
      </div>
      <RHControls
        busy={s.busy}
        cfReady={s.cfReady}
        onReplayDisaster={() => play("naive")}
        onReplaySave={() => play("guarded")}
        onReset={reset}
        onCounterfactual={() => setCfOpen(true)}
        onLiveProof={() => { setLpResult(null); setLpOpen(true); }}
      />
      <RHVerdictFlash flash={s.flash} />
      <RHProvenanceDrawer open={drawerOpen} onClose={() => setDrawerOpen(false)} profile={F.threat_profile} highlight={highlight} />
      {cfOpen && (
        <RHCounterfactual
          prWithout={F.pr_without}
          prWith={F.pr_with}
          count={s.incidents.count || 3}
          exposure={s.incidents.exposure.length ? s.incidents.exposure : ["user PII", "API secret", "data loss"]}
          onClose={() => setCfOpen(false)}
        />
      )}
      {lpOpen && <RHLiveProofPanel busy={lpBusy} result={lpResult} onPick={onPick} onClose={() => setLpOpen(false)} />}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
