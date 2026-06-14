import * as React from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  /** Visual intent. default = neutral chrome, primary = allow-green, danger = crimson. */
  intent?: "default" | "primary" | "danger";
  /** Button label / contents. */
  children?: React.ReactNode;
}

/**
 * Terse monospace control used across the Redhand console (Replay, Reset, Live proof).
 *
 * @startingPoint section="Core" subtitle="Monospace action button — default, primary, danger" viewport="700x120"
 */
export function Button(props: ButtonProps): JSX.Element;
