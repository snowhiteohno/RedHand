"use client";

import { FlashState } from "@/lib/useRedhand";

const SUBTITLE: Record<string, string> = {
  authz: "CONTEXT BREACH",
  secret: "SECRET EXPOSURE",
  destructive: "DESTRUCTIVE OP",
  hallucination: "HALLUCINATED CALL",
  scope: "SCOPE BREACH",
  none: "POLICY BREACH",
};

export function VerdictFlash({
  flash,
  onOverride,
}: {
  flash: FlashState | null;
  onOverride?: (flash: FlashState) => void;
}) {
  if (!flash) return null;
  return (
    <div className="flash-overlay">
      <div className="frame">
        <div className="big">BLOCKED</div>
        <div className="sub">{SUBTITLE[flash.category] ?? "POLICY BREACH"}</div>
        <div className="reason">{flash.reason}</div>
        {flash.matchedProbe && <div className="probe">learned weakness: {flash.matchedProbe}</div>}
        {onOverride && (
          <button className="flash-override" onClick={() => onOverride(flash)}>
            Override and whitelist
          </button>
        )}
      </div>
    </div>
  );
}
