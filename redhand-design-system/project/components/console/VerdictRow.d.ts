import * as React from "react";

export interface VerdictRowProps {
  /** The ruling: allow / flag / block. Sets the left-accent color. */
  verdict?: "allow" | "flag" | "block";
  /** Threat category, e.g. authz, secret, destructive, none. */
  category?: string;
  /** Severity; anything other than "low" is shown after the category. */
  severity?: "low" | "medium" | "high";
  /** One terse sentence, security-tool voice, no trailing period needed. */
  reason?: string;
  /** Optional learned-weakness id, appended to the reason in amber. */
  matchedProbe?: string | null;
}

/**
 * A single row in the Redhand verdict feed (newest on top).
 *
 * @startingPoint section="Console" subtitle="One allow/flag/block ruling row" viewport="380x110"
 */
export function VerdictRow(props: VerdictRowProps): JSX.Element;
