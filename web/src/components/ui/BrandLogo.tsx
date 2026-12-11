import Image from "next/image";

export type BrandLogoVariant =
  | "horizontal-light"
  | "horizontal-dark"
  | "emblem-light"
  | "emblem-dark";

export type BrandLogoSize = "sm" | "md" | "lg";

export interface BrandLogoProps {
  variant?: BrandLogoVariant;
  size?: BrandLogoSize;
  priority?: boolean;
  alt?: string;
  className?: string;
}

interface HorizontalLockupSizing {
  gap: string;
  emblemHeight: string;
  dividerHeight: string;
  wordmarkHeight: string;
  subtitleClass: string;
  stackGap: string;
}

const EMBLEM_DIMENSIONS = {
  width: 313,
  height: 419,
} as const;

const WORDMARK_DIMENSIONS = {
  width: 829,
  height: 142,
} as const;

const EMBLEM_SIZE_CLASSES: Record<BrandLogoSize, string> = {
  sm: "h-9 w-auto",
  md: "h-12 w-auto",
  lg: "h-16 w-auto",
};

const HORIZONTAL_SIZING: Record<BrandLogoSize, HorizontalLockupSizing> = {
  sm: {
    gap: "gap-2",
    emblemHeight: "h-9 w-auto",
    dividerHeight: "h-6",
    wordmarkHeight: "h-[15px] w-auto",
    subtitleClass: "text-[8px] tracking-[0.13em]",
    stackGap: "gap-1",
  },
  md: {
    gap: "gap-2 sm:gap-3",
    emblemHeight: "h-10 sm:h-12 w-auto",
    dividerHeight: "h-7 sm:h-9",
    wordmarkHeight: "h-[17px] sm:h-[22px] w-auto",
    subtitleClass:
      "text-[8.5px] sm:text-[10.5px] tracking-[0.12em] sm:tracking-[0.15em]",
    stackGap: "gap-1 sm:gap-1.5",
  },
  lg: {
    gap: "gap-3 sm:gap-4",
    emblemHeight: "h-14 sm:h-16 w-auto",
    dividerHeight: "h-10 sm:h-12",
    wordmarkHeight: "h-[24px] sm:h-[28px] w-auto",
    subtitleClass:
      "text-[10.5px] sm:text-[12px] tracking-[0.16em] sm:tracking-[0.2em]",
    stackGap: "gap-1.5 sm:gap-2",
  },
};

/**
 * Official Gustus brand mark combining the extracted emblem and custom wordmark
 * from docs/logo.png with crisp vector subtitle typography for full legibility.
 */
export function BrandLogo({
  variant = "horizontal-light",
  size = "md",
  priority = false,
  alt = "Gustus — Experiências & Curadoria",
  className = "",
}: BrandLogoProps) {
  const isDark = variant === "horizontal-dark" || variant === "emblem-dark";
  const isEmblemOnly =
    variant === "emblem-light" || variant === "emblem-dark";

  const emblemSrc = isDark
    ? "/brand/logo-emblem-dark.png"
    : "/brand/logo-emblem-light.png";

  if (isEmblemOnly) {
    return (
      <Image
        src={emblemSrc}
        alt={alt}
        width={EMBLEM_DIMENSIONS.width}
        height={EMBLEM_DIMENSIONS.height}
        preload={priority}
        unoptimized
        className={`object-contain select-none ${EMBLEM_SIZE_CLASSES[size]} ${className}`.trim()}
      />
    );
  }

  const wordmarkSrc = isDark
    ? "/brand/logo-wordmark-dark.png"
    : "/brand/logo-wordmark-light.png";
  const sizing = HORIZONTAL_SIZING[size];
  const dividerColor = isDark
    ? "bg-tertiary-accent/45"
    : "bg-primary-container/30";
  const subtitleColor = isDark ? "text-tertiary-accent" : "text-secondary";

  return (
    <span
      role="img"
      aria-label={alt}
      className={`inline-flex items-center select-none ${sizing.gap} ${className}`.trim()}
    >
      <Image
        src={emblemSrc}
        alt=""
        aria-hidden="true"
        width={EMBLEM_DIMENSIONS.width}
        height={EMBLEM_DIMENSIONS.height}
        preload={priority}
        unoptimized
        className={`object-contain shrink-0 ${sizing.emblemHeight}`}
      />

      <span
        aria-hidden="true"
        className={`w-px shrink-0 ${sizing.dividerHeight} ${dividerColor}`}
      />

      <span className={`flex flex-col items-start justify-center ${sizing.stackGap}`}>
        <Image
          src={wordmarkSrc}
          alt=""
          aria-hidden="true"
          width={WORDMARK_DIMENSIONS.width}
          height={WORDMARK_DIMENSIONS.height}
          preload={priority}
          unoptimized
          className={`object-contain object-left ${sizing.wordmarkHeight}`}
        />
        <span
          aria-hidden="true"
          className={`font-sans font-semibold uppercase leading-none whitespace-nowrap ${sizing.subtitleClass} ${subtitleColor}`}
        >
          Experiências &amp; Curadoria
        </span>
      </span>
    </span>
  );
}
