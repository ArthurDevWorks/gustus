import type { ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "secondary" | "ghost";

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  fullWidth?: boolean;
  children: ReactNode;
}

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    "bg-primary-container text-white border border-transparent hover:bg-primary active:bg-primary-container-active active:scale-[0.98] shadow-level-1",
  secondary:
    "bg-transparent text-secondary-accent border-[1.5px] border-secondary-accent hover:bg-wine-soft-tint focus-visible:bg-wine-soft-tint active:scale-[0.98]",
  ghost:
    "bg-transparent text-on-surface-charcoal border border-transparent hover:underline underline-offset-4",
};

/**
 * Editorial action button following the Intimate Fine Dining Concierge system.
 */
export function Button({
  variant = "primary",
  fullWidth = false,
  className = "",
  type = "button",
  children,
  ...props
}: ButtonProps) {
  const widthClass = fullWidth ? "w-full" : "";
  const baseClasses =
    "inline-flex items-center justify-center gap-2 min-h-[48px] px-5 rounded-[0.5rem] font-sans text-[15px] leading-5 font-semibold tracking-[0.01em] transition-all duration-150 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary-container/15";

  return (
    <button
      type={type}
      className={`${baseClasses} ${VARIANT_CLASSES[variant]} ${widthClass} ${className}`.trim()}
      {...props}
    >
      {children}
    </button>
  );
}
