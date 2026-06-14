import React from "react";

/**
 * Redhand action button. Monospace, sharp 2px corners, three intents:
 * default (neutral), primary (allow-green outline), danger (crimson outline).
 */
export function Button({
  children,
  intent = "default",
  disabled = false,
  onClick,
  title,
  type = "button",
  className = "",
  ...rest
}) {
  const intentClass = intent === "default" ? "" : ` ${intent}`;
  return (
    <button
      type={type}
      className={`rh-btn${intentClass}${className ? ` ${className}` : ""}`}
      disabled={disabled}
      onClick={onClick}
      title={title}
      {...rest}
    >
      {children}
    </button>
  );
}
