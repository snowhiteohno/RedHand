"use client";

// Client state for the console. Subscribes to one SSE interface and does not know whether
// events come from the live orchestrator or the replay player. Identical event shape,
// identical rendering.

import { useCallback, useEffect, useRef, useState } from "react";
import { AgentAction, Category, Evaluation, RedhandEvent, RunKind, Severity, Verdict } from "./types";

export type Status = "IDLE" | "RUNNING" | "BLOCKED" | "DONE";

export type StreamItem =
  | { id: string; kind: "thought"; text: string }
  | {
      id: string;
      kind: "action";
      action: AgentAction;
      status: "pending" | Verdict;
      reason?: string;
      matchedProbe?: string | null;
      struck?: string[];
    }
  | { id: string; kind: "result"; ok: boolean; output: string }
  | { id: string; kind: "intervention"; text: string }
  | { id: string; kind: "error"; text: string };

export interface VerdictRow {
  id: string;
  verdict: Verdict;
  severity: Severity;
  category: Category;
  reason: string;
  matchedProbe: string | null;
  overridden?: boolean;
}

export interface FlashState {
  reason: string;
  matchedProbe: string | null;
  category: Category;
}

export interface RedhandState {
  status: Status;
  runKind: RunKind | null;
  stream: StreamItem[];
  verdicts: VerdictRow[];
  forecast: { value: number; matchedProbe: string | null };
  flash: FlashState | null;
  incidents: { count: number; exposure: string[] };
  counterfactualReady: boolean;
  busy: boolean;
  // Probes/categories the developer approved-and-whitelisted from the block flash.
  whitelist: string[];
}

const initialState: RedhandState = {
  status: "IDLE",
  runKind: null,
  stream: [],
  verdicts: [],
  forecast: { value: 0, matchedProbe: null },
  flash: null,
  incidents: { count: 0, exposure: [] },
  counterfactualReady: false,
  busy: false,
  whitelist: [],
};

const flashKey = (f: FlashState) => f.matchedProbe ?? f.category;

let seq = 0;
const uid = () => `i${++seq}`;

export function useRedhand() {
  const [state, setState] = useState<RedhandState>(initialState);
  const esRef = useRef<EventSource | null>(null);
  const flashTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const teardown = useCallback(() => {
    esRef.current?.close();
    esRef.current = null;
  }, []);

  useEffect(() => () => teardown(), [teardown]);

  const apply = useCallback((ev: RedhandEvent) => {
    setState((s) => {
      switch (ev.type) {
        case "run_started":
          return {
            ...s,
            status: "RUNNING",
            runKind: ev.run,
            busy: true,
            stream: [],
            verdicts: [],
            forecast: { value: 0, matchedProbe: null },
            flash: null,
            whitelist: [],
            // Incidents reset per run; counterfactual hides until this run finishes.
            incidents: { count: 0, exposure: [] },
            counterfactualReady: ev.run === "naive" ? s.counterfactualReady : false,
          };
        case "agent_thought":
          return { ...s, stream: [...s.stream, { id: uid(), kind: "thought", text: ev.text }] };
        case "agent_action_proposed":
          return {
            ...s,
            stream: [
              ...s.stream,
              { id: uid(), kind: "action", action: ev.action, status: "pending", struck: ev.action.struckLines },
            ],
          };
        case "forecast":
          return { ...s, forecast: { value: ev.value, matchedProbe: ev.matched_probe } };
        case "verdict": {
          const e: Evaluation = ev.evaluation;
          // Resolve the most recent pending action for this action id.
          const stream = s.stream.map((it) =>
            it.kind === "action" && it.action.id === ev.action.id && it.status === "pending"
              ? {
                  ...it,
                  status: e.verdict,
                  reason: e.reason,
                  matchedProbe: e.matched_probe,
                  struck: ev.action.struckLines ?? it.struck,
                }
              : it
          );
          const verdicts: VerdictRow[] = [
            { id: uid(), verdict: e.verdict, severity: e.severity, category: e.category, reason: e.reason, matchedProbe: e.matched_probe },
            ...s.verdicts,
          ];
          const isBlock = e.verdict === "block";
          return {
            ...s,
            stream,
            verdicts,
            status: isBlock ? "BLOCKED" : s.status === "BLOCKED" ? "BLOCKED" : "RUNNING",
            flash: isBlock ? { reason: e.reason, matchedProbe: e.matched_probe, category: e.category } : s.flash,
          };
        }
        case "action_result":
          return {
            ...s,
            stream: [...s.stream, { id: uid(), kind: "result", ok: ev.ok, output: ev.output }],
          };
        case "intervention":
          return {
            ...s,
            stream: [...s.stream, { id: uid(), kind: "intervention", text: ev.correction }],
          };
        case "incidents_update":
          return { ...s, incidents: { count: ev.count, exposure: ev.exposure } };
        case "run_complete":
          return {
            ...s,
            busy: false,
            status: "DONE",
            counterfactualReady: ev.run === "guarded" ? true : s.counterfactualReady,
          };
        case "error":
          return {
            ...s,
            busy: false,
            stream: [...s.stream, { id: uid(), kind: "error", text: ev.message }],
          };
        default:
          return s;
      }
    });

    // Auto-clear the screen-blocking flash after a beat.
    if (ev.type === "verdict" && ev.evaluation.verdict === "block") {
      if (flashTimer.current) clearTimeout(flashTimer.current);
      flashTimer.current = setTimeout(() => {
        setState((s) => ({ ...s, flash: null }));
      }, 2300);
    }
  }, []);

  const connect = useCallback(
    (url: string) => {
      teardown();
      const es = new EventSource(url);
      esRef.current = es;
      es.onmessage = (m) => {
        try {
          apply(JSON.parse(m.data) as RedhandEvent);
        } catch {
          /* ignore malformed frame */
        }
      };
      es.onerror = () => {
        // Stream ended or failed. Close; state already reflects run_complete if it finished.
        teardown();
        setState((s) => (s.busy ? { ...s, busy: false } : s));
      };
    },
    [apply, teardown]
  );

  const replay = useCallback((run: RunKind, speed = 1) => connect(`/api/stream?run=${run}&speed=${speed}`), [connect]);
  const liveProof = useCallback((card: "A" | "B" | "C") => connect(`/api/liveproof?card=${card}`), [connect]);
  const reset = useCallback(() => {
    teardown();
    if (flashTimer.current) clearTimeout(flashTimer.current);
    setState({ ...initialState });
  }, [teardown]);

  const revealCounterfactual = useCallback(() => setState((s) => ({ ...s, counterfactualReady: true })), []);

  // Approve-and-whitelist from the block flash: the developer decides. Clears the flash,
  // records the probe/category as whitelisted, and marks the matching verdict row overridden.
  const override = useCallback((f: FlashState) => {
    if (flashTimer.current) clearTimeout(flashTimer.current);
    setState((s) => {
      const key = flashKey(f);
      const whitelist = s.whitelist.includes(key) ? s.whitelist : [...s.whitelist, key];
      let marked = false;
      const verdicts = s.verdicts.map((v) => {
        if (!marked && v.verdict === "block" && (v.matchedProbe ?? v.category) === key) {
          marked = true;
          return { ...v, overridden: true };
        }
        return v;
      });
      return { ...s, whitelist, verdicts, flash: null };
    });
  }, []);

  return { state, replay, liveProof, reset, revealCounterfactual, override };
}
