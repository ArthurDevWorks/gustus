import type { Config } from "tailwindcss";

/**
 * Gustus Design System tokens ("Intimate Fine Dining Concierge").
 * Source of truth: docs/telas-deisgner/DESIGN.md and docs/prd.md.
 */
const config: Config = {
  content: ["./src/**/*.{ts,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        "canvas-cream": "#FDFBF7",
        "surface-card": "#FFFFFF",
        "surface-cream-hover": "#F4EFE6",
        "primary-container": "#4A0E17",
        "primary-container-active": "#380A11",
        primary: "#2A0006",
        "wine-soft-tint": "#FAF0F1",
        "secondary-accent": "#D97757",
        secondary: "#99462A",
        "tertiary-accent": "#E5A93C",
        "gold-light-tint": "#FDF6EA",
        "on-surface": "#1B1B21",
        "on-surface-charcoal": "#1E1E24",
        "on-surface-variant": "#544343",
        "border-delicate": "#EDE4DA",
        error: "#BA1A1A",
        outline: "#867273",
        "outline-variant": "#D9C1C1",
        "surface-container-low": "#F5F2FB",
        "surface-container": "#EFECF5",
        "surface-container-high": "#EAE7EF",
      },
      fontFamily: {
        serif: ["var(--font-playfair)", "Playfair Display", "Georgia", "serif"],
        sans: [
          "var(--font-jakarta)",
          "Plus Jakarta Sans",
          "system-ui",
          "sans-serif",
        ],
        display: [
          "var(--font-playfair)",
          "Playfair Display",
          "Georgia",
          "serif",
        ],
      },
      fontSize: {
        "display-hero": [
          "3rem",
          { lineHeight: "3.5rem", letterSpacing: "-0.02em", fontWeight: "600" },
        ],
        "display-hero-mobile": [
          "2.125rem",
          {
            lineHeight: "2.625rem",
            letterSpacing: "-0.01em",
            fontWeight: "600",
          },
        ],
        "headline-lg": [
          "2.25rem",
          {
            lineHeight: "2.75rem",
            letterSpacing: "-0.015em",
            fontWeight: "500",
          },
        ],
        "headline-lg-mobile": [
          "1.75rem",
          { lineHeight: "2.25rem", fontWeight: "500" },
        ],
        "headline-md": [
          "1.625rem",
          { lineHeight: "2.125rem", fontWeight: "500" },
        ],
        "headline-sm": [
          "1.25rem",
          { lineHeight: "1.75rem", fontWeight: "600" },
        ],
        "body-lg": ["1.125rem", { lineHeight: "1.75rem", fontWeight: "400" }],
        "body-md": ["0.9375rem", { lineHeight: "1.5rem", fontWeight: "400" }],
        "body-sm": ["0.8125rem", { lineHeight: "1.25rem", fontWeight: "400" }],
        "label-lg": [
          "0.9375rem",
          { lineHeight: "1.25rem", letterSpacing: "0.01em", fontWeight: "600" },
        ],
        "label-md": [
          "0.8125rem",
          {
            lineHeight: "1.125rem",
            letterSpacing: "0.02em",
            fontWeight: "600",
          },
        ],
        "label-sm": [
          "0.6875rem",
          { lineHeight: "1rem", letterSpacing: "0.05em", fontWeight: "600" },
        ],
      },
      spacing: {
        gutter: "1.25rem",
        "gutter-desktop": "2rem",
        margin: "1.25rem",
        "margin-desktop": "3rem",
      },
      borderRadius: {
        sm: "0.25rem",
        DEFAULT: "0.5rem",
        md: "0.75rem",
        lg: "1rem",
        xl: "1.5rem",
        full: "9999px",
      },
      boxShadow: {
        "level-0": "none",
        "level-1":
          "0px 4px 20px -2px rgba(30, 30, 36, 0.04), 0px 1px 3px rgba(30, 30, 36, 0.02)",
        "level-2":
          "0px 12px 32px -4px rgba(74, 14, 23, 0.08), 0px 4px 8px -2px rgba(30, 30, 36, 0.03)",
        "level-3": "0px 24px 48px -12px rgba(30, 30, 36, 0.16)",
      },
    },
  },
  plugins: [],
};

export default config;
