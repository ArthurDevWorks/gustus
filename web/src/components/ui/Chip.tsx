import type { ButtonHTMLAttributes, ReactNode } from "react";

export interface ChipProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  active?: boolean;
  showAccentDot?: boolean;
  children: ReactNode;
}

/**
 * Compact pill-shaped filter and preference selector chip.
 */
export function Chip({
  active = false,
  showAccentDot = false,
  className = "",
  type = "button",
  children,
  ...props
}: ChipProps) {
  const stateClasses = active
    ? "bg-wine-soft-tint border-primary-container text-primary-container"
    : "bg-surface-card border-border-delicate text-on-surface-charcoal hover:bg-surface-cream-hover";

  const baseClasses =
    "inline-flex items-center justify-center gap-2 rounded-full border py-3 px-4 font-sans text-[13px] leading-[18px] font-semibold tracking-[0.02em] transition-colors duration-150 cursor-pointer focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary-container/15";

  return (
    <button
      type={type}
      aria-pressed={active}
      className={`${baseClasses} ${stateClasses} ${className}`.trim()}
      {...props}
    >
      {active && showAccentDot ? (
        <span
          aria-hidden="true"
          className="h-1.5 w-1.5 rounded-full bg-tertiary-accent shrink-0"
        />
      ) : null}
      <span>{children}</span>
    </button>
  );
}
