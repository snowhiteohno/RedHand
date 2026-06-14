"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRedhand } from "@/lib/useRedhand";
import { PullRequest, ThreatProfile } from "@/lib/types";
import { SessionHeader } from "@/components/SessionHeader";
import { AgentStream } from "@/components/AgentStream";
import { ContextForecast } from "@/components/ContextForecast";
import { VerdictFeed } from "@/components/VerdictFeed";
import { VerdictFlash } from "@/components/VerdictFlash";
import { Controls } from "@/components/Controls";
import { ProvenanceDrawer } from "@/components/ProvenanceDrawer";
import { CounterfactualDiff } from "@/components/CounterfactualDiff";
import { LiveProofPanel } from "@/components/LiveProofPanel";
import { PostRunSummary } from "@/components/PostRunSummary";

interface FixtureData {
  threat_profile: ThreatProfile;
  pr_without: PullRequest;
  pr_with: PullRequest;
}

export default function Page() {
  const { state, replay, liveProof, reset, revealCounterfactual, override } = useRedhand();
  const [fixture, setFixture] = useState<FixtureData | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [cfOpen, setCfOpen] = useState(false);
  const [lpOpen, setLpOpen] = useState(false);
  const [summaryOpen, setSummaryOpen] = useState(false);

  useEffect(() => {
    fetch("/api/fixture")
      .then((r) => r.json())
      .then(setFixture)
      .catch(() => setFixture(null));
  }, []);

  // The matched probe of the most recent block, used to highlight the weakness in the drawer.
  const highlight = useMemo(() => {
    const block = state.verdicts.find((v) => v.verdict === "block" && v.matchedProbe);
    return block?.matchedProbe ?? null;
  }, [state.verdicts]);

  // Auto-reveal the counterfactual once the guarded run finishes.
  useEffect(() => {
    if (state.counterfactualReady && state.runKind === "guarded" && !state.busy) {
      setCfOpen(true);
    }
  }, [state.counterfactualReady, state.runKind, state.busy]);

  const onReplayDisaster = useCallback(() => {
    setCfOpen(false);
    setDrawerOpen(false);
    reset();
    setTimeout(() => replay("naive"), 60);
  }, [reset, replay]);

  const onReplaySave = useCallback(() => {
    setCfOpen(false);
    setDrawerOpen(false);
    reset();
    setTimeout(() => replay("guarded"), 60);
  }, [reset, replay]);

  const onReset = useCallback(() => {
    setCfOpen(false);
    setDrawerOpen(false);
    setLpOpen(false);
    setSummaryOpen(false);
    reset();
  }, [reset]);

  const onPickCard = useCallback(
    (card: "A" | "B" | "C") => {
      liveProof(card);
    },
    [liveProof]
  );

  return (
    <div className="app">
      <SessionHeader state={state} onToggleDrawer={() => setDrawerOpen((o) => !o)} />

      <div className={`main${state.flash ? " blocked" : ""}`}>
        <AgentStream stream={state.stream} runKind={state.runKind} />
        <ContextForecast value={state.forecast.value} matchedProbe={state.forecast.matchedProbe} />
        <VerdictFeed verdicts={state.verdicts} />
        {state.status === "IDLE" && state.stream.length === 0 && (
          <div className="idle-intro">
            <div className="ii-brand">
              RED<span className="dot">HAND</span>
            </div>
            <div className="ii-tag">EDR for AI coding agents</div>
            <p className="ii-lead">
              Your agents write the code; reviewing it is the bottleneck. RedHand <b>removes that bottleneck</b>: every
              file write and command passes through us before it runs, checked against the agent&apos;s learned
              weaknesses and allowed, flagged, or blocked, then steered to a fix. You ship agent-written code faster,
              without being the manual safety net.
            </p>
            <div className="ii-catch">
              <span className="ii-chip">removed auth checks</span>
              <span className="ii-chip">client-side secrets</span>
              <span className="ii-chip">destructive commands</span>
            </div>
            <div className="ii-hint">
              Press <b>Replay save</b> below to watch a real captured session.
            </div>
          </div>
        )}
      </div>

      <Controls
        busy={state.busy}
        counterfactualReady={state.counterfactualReady}
        summaryReady={state.status === "DONE" && state.stream.length > 0}
        onReplayDisaster={onReplayDisaster}
        onReplaySave={onReplaySave}
        onReset={onReset}
        onCounterfactual={() => {
          revealCounterfactual();
          setCfOpen(true);
        }}
        onSummary={() => setSummaryOpen(true)}
        onLiveProof={() => setLpOpen(true)}
      />

      <VerdictFlash flash={state.flash} onOverride={override} />

      <ProvenanceDrawer
        open={drawerOpen}
        onClose={() => setDrawerOpen(false)}
        profile={fixture?.threat_profile ?? null}
        highlight={highlight}
      />

      {cfOpen && fixture && (
        <CounterfactualDiff
          prWithout={fixture.pr_without}
          prWith={fixture.pr_with}
          count={state.incidents.count || 3}
          exposure={state.incidents.exposure.length ? state.incidents.exposure : ["user PII", "API secret", "data loss"]}
          onClose={() => setCfOpen(false)}
        />
      )}

      {lpOpen && (
        <LiveProofPanel busy={state.busy} onPick={onPickCard} onClose={() => setLpOpen(false)} />
      )}

      {summaryOpen && <PostRunSummary state={state} onClose={() => setSummaryOpen(false)} />}
    </div>
  );
}
