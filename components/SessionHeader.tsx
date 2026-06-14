"use client";

import { RedhandState } from "@/lib/useRedhand";

export function SessionHeader({
  state,
  onToggleDrawer,
}: {
  state: RedhandState;
  onToggleDrawer: () => void;
}) {
  return (
    <header className="header">
      <div className="header-left">
        <span className="brand">
          RED<span className="dot">HAND</span>
        </span>
        <span className="meta">
          repo: <b>synthetic-shop</b>
        </span>
        <span className={`pill ${state.status}`}>{state.status}</span>
      </div>

      <div className="header-right">
        <div className={`incidents${state.incidents.count > 0 ? " has-incidents" : ""}`}>
          <span className="label">Incidents Prevented</span>
          <span className="count" key={state.incidents.count}>
            {state.incidents.count}
          </span>
          {state.incidents.exposure.length > 0 && (
            <span className="exposure">[{state.incidents.exposure.join(", ")}]</span>
          )}
        </div>
        <button className="drawer-toggle" onClick={onToggleDrawer}>
          Provenance Drawer
        </button>
      </div>
    </header>
  );
}
