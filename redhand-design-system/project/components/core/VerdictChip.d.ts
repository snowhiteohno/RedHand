import * as React from "react";

export type Verdict = "allow" | "flag" | "block";

export interface VerdictChipProps {
  /** The ruling. allow = green, flag = amber, block = crimson. */
  verdict?: Verdict;
  /** Optional label override; defaults to the uppercased verdict. */
  children?: React.ReactNode;
}

/** Small monospace chip encoding a single allow/flag/block ruling. */
export function VerdictChip(props: VerdictChipProps): JSX.Element;
