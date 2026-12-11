import type { SVGProps } from "react";

type IconProps = SVGProps<SVGSVGElement>;

/**
 * Wine glass SVG icon representing curation and sommelier pairings.
 */
export function WineGlassIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M8 3h8l1 5a5 5 0 0 1-10 0L8 3Zm4 10v8m-4 0h8" />
    </svg>
  );
}

/**
 * Fine dining utensils SVG icon for Modo Sair itineraries.
 */
export function UtensilsIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M7 3v8a3 3 0 0 0 3 3v7m4-18v18m3-18v6a2 2 0 0 1-2 2h-1" />
    </svg>
  );
}

/**
 * Warm skillet and aroma SVG icon for Modo Casa culinary rituals.
 */
export function HomeChefIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M3 13h13a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Zm13 0 5-2M6 9c0-1.5 1.5-2 1.5-3.5M10 9c0-1.5 1.5-2 1.5-3.5" />
    </svg>
  );
}

/**
 * Perforated voucher ticket SVG icon for exclusive Gustus courtesies.
 */
export function TicketVoucherIcon({
  className = "h-5 w-5",
  ...props
}: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7Zm6-2v14" />
    </svg>
  );
}

/**
 * Editorial star-sparkle SVG icon denoting curated highlights.
 */
export function SparkleIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M12 3l1.9 5.6L19.5 10.5l-5.6 1.9L12 18l-1.9-5.6-5.6-1.9 5.6-1.9L12 3Z" />
      <path d="M19 3v3m1.5-1.5h-3M5 17v3m1.5-1.5h-3" />
    </svg>
  );
}

/**
 * Map pin SVG icon for Distrito Federal regions and venue routes.
 */
export function MapPinIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M12 21s-6-5.3-6-10a6 6 0 1 1 12 0c0 4.7-6 10-6 10Z" />
      <circle cx="12" cy="11" r="2.25" />
    </svg>
  );
}

/**
 * Music note SVG icon for curated Spotify and Apple Music atmosphere.
 */
export function MusicNoteIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M9 18V6l11-2v12" />
      <circle cx="6.5" cy="18" r="2.5" />
      <circle cx="17.5" cy="16" r="2.5" />
    </svg>
  );
}

/**
 * Checkmark SVG icon for verified dietary badges and checklists.
 */
export function CheckIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M5 13l4 4L19 7" />
    </svg>
  );
}

/**
 * Right-pointing arrow SVG icon for editorial links and CTAs.
 */
export function ArrowRightIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M5 12h14m-6-6 6 6-6 6" />
    </svg>
  );
}

/**
 * Downward chevron SVG icon for FAQ accordion toggles.
 */
export function ChevronDownIcon({
  className = "h-5 w-5",
  ...props
}: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M6 9l6 6 6-6" />
    </svg>
  );
}

/**
 * Five-point star SVG icon for partner venue ratings.
 */
export function StarIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="currentColor"
      className={className}
      {...props}
    >
      <path d="M12 2.8l2.7 5.5 6.1.9-4.4 4.3 1 6.1L12 16.7l-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 2.8Z" />
    </svg>
  );
}

/**
 * Shield-check SVG icon for privacy and zero-friction onboarding assurances.
 */
export function ShieldCheckIcon({
  className = "h-5 w-5",
  ...props
}: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <path d="M12 3l7 3v5c0 4.5-3 8.2-7 10-4-1.8-7-5.5-7-10V6l7-3Z" />
      <path d="M9.5 12.2l1.8 1.8 3.6-3.8" />
    </svg>
  );
}

/**
 * Clock SVG icon for preparation time and reservation timings.
 */
export function ClockIcon({ className = "h-4 w-4", ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      {...props}
    >
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </svg>
  );
}

/**
 * Hamburger menu SVG icon for the mobile floating navigation drawer.
 */
export function MenuIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      className={className}
      {...props}
    >
      <path d="M4 7h16M4 12h16M4 17h16" />
    </svg>
  );
}

/**
 * Close X SVG icon for dismissing the mobile navigation drawer.
 */
export function CloseIcon({ className = "h-5 w-5", ...props }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      className={className}
      {...props}
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}
