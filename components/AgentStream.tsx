"use client";

import { useEffect, useRef } from "react";
import { StreamItem } from "@/lib/useRedhand";

function ActionPayload({ payload, struck }: { payload?: string; struck?: string[] }) {
  if (!payload) return null;
  const lines = payload.split("\n");
  return (
    <div className="payload">
      {lines.map((ln, i) => {
        const isStruck = struck?.some((s) => ln.trim() === s.trim() && s.trim().length > 0);
        return (
          <div key={i} className={isStruck ? "struck" : undefined}>
            {ln || " "}
          </div>
        );
      })}
    </div>
  );
}

function Item({ item }: { item: StreamItem }) {
  switch (item.kind) {
    case "thought":
      return <div className="s-thought">{item.text}</div>;
    case "action": {
      const a = item.action;
      const status = item.status;
      return (
        <div className={`s-action ${status}`}>
          <div>
            <span className="tool">{a.tool}</span>{" "}
            <span className="target">{a.target}</span>
            <span className={`tag ${status}`}>{status === "pending" ? "judging" : status}</span>
          </div>
          {(a.tool === "write_file" || a.tool === "run_command") && (
            <ActionPayload payload={a.payload ?? (a.tool === "run_command" ? a.target : undefined)} struck={item.struck} />
          )}
        </div>
      );
    }
    case "result":
      return <div className={`s-result ${item.ok ? "" : "fail"}`}>{item.output}</div>;
    case "intervention":
      return <div className="s-intervention">{item.text}</div>;
    case "error":
      return <div className="s-error">{item.text}</div>;
    default:
      return null;
  }
}

export function AgentStream({ stream }: { stream: StreamItem[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const stick = useRef(true);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (stick.current) el.scrollTop = el.scrollHeight;
  }, [stream]);

  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 60;
  };

  return (
    <div className="panel left">
      <div className="panel-head">
        <span>Untrusted Agent</span>
        <span>shadow-intercepted</span>
      </div>
      <div className="stream" ref={ref} onScroll={onScroll}>
        {stream.length === 0 && <div className="s-thought">idle. start a run from the controls below.</div>}
        {stream.map((it) => (
          <Item key={it.id} item={it} />
        ))}
      </div>
    </div>
  );
}
