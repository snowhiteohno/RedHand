import * as React from "react";

export type SessionStatus = "IDLE" | "RUNNING" | "BLOCKED" | "DONE";

export interface StatusPillProps {
  /** Session state. Drives the pill color: RUNNING green, BLOCKED crimson, DONE neutral. */
  status?: SessionStatus;
  /** Optional override label; defaults to the status text. */
  children?: React.ReactNode;
}

/** Live session-status pill shown in the SessionHeader. */
export function StatusPill(props: StatusPillProps): JSX.Element;
