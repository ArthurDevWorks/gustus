import type { HTMLAttributes, ReactNode } from "react";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  elevated?: boolean;
  children: ReactNode;
}

/**
 * Tactile card surface built on #FFFFFF with hairline #EDE4DA border and Level 1 elevation.
 */
export function Card({
  elevated = true,
  className = "",
  children,
  ...props
}: CardProps) {
  const elevationClass = elevated ? "shadow-level-1" : "shadow-level-0";
  const baseClasses =
    "bg-surface-card border border-border-delicate rounded-[0.5rem] p-5";

  return (
    <div
      className={`${baseClasses} ${elevationClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </div>
  );
}
