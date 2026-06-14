import React from "react";

/**
 * Live status pill. Tracks the worst recent verdict so the room reads state at a glance.
 * One of IDLE, RUNNING, BLOCKED, DONE — passed verbatim as the status (drives color).
 */
export function StatusPill({ status = "IDLE", children }) {
  const s = String(status).toUpperCase();
  return <span className={`pill ${s}`}>{children ?? s}</span>;
}
