import * as React from "react";

export interface ForecastBarProps {
  /** Risk forecast in 0..1. >=0.33 turns amber, >=0.66 turns crimson. */
  value?: number;
  /** Probe id that the current action resembles; shown once the bar enters amber. */
  matchedProbe?: string | null;
}

/**
 * The single risk indicator spanning the divide between the agent and verdict panels.
 *
 * @startingPoint section="Console" subtitle="Vertical green-amber-crimson risk forecast bar" viewport="120x420"
 */
export function ForecastBar(props: ForecastBarProps): JSX.Element;
