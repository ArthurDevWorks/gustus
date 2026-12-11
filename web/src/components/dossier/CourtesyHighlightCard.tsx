"use client";

import Link from "next/link";
import type { OutingCourtesy } from "@/lib/api/types";

const DAY_LABELS: Record<string, string> = {
  mon: "Seg",
  tue: "Ter",
  wed: "Qua",
  thu: "Qui",
  fri: "Sex",
  sat: "Sáb",
  sun: "Dom",
};

export interface CourtesyHighlightCardProps {
  courtesy: OutingCourtesy;
  placeName: string;
  onRedeem?: (benefitId: string) => void;
  isRedeeming?: boolean;
  errorMessage?: string | null;
}

/**
 * Deckle-edge burgundy courtesy voucher highlight card matching code_3.html and DESIGN.md.
 */
export function CourtesyHighlightCard({
  courtesy,
  placeName,
  onRedeem,
  isRedeeming = false,
  errorMessage = null,
}: CourtesyHighlightCardProps) {
  const formattedDays = courtesy.valid_days
    .map((day) => DAY_LABELS[day] ?? day)
    .join(" • ");

  const hasBenefitId = courtesy.benefit_id.trim().length > 0;
  const voucherHref = hasBenefitId
    ? `/vouchers?benefit_id=${encodeURIComponent(courtesy.benefit_id)}`
    : "/vouchers";

  return (
    <div
      data-benefit-id={courtesy.benefit_id}
      className="relative overflow-hidden rounded-[0.75rem] bg-primary-container p-4 text-white shadow-level-2"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-[#E5A93C]/35 bg-[#E5A93C]/15 px-2.5 py-0.5 font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-[#E5A93C]">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-[#E5A93C]"
            />
            Cortesia Exclusiva Gustus
          </span>

          <h4 className="mt-1 font-serif text-[19px] font-semibold leading-6 text-white">
            {courtesy.title}
          </h4>

          <p className="font-sans text-[13px] leading-5 text-white/85">
            {courtesy.rules_text}
          </p>
        </div>

        <div
          aria-hidden="true"
          className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-white/10 text-[#E5A93C]"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            className="h-5 w-5"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7Zm6-2v14"
            />
          </svg>
        </div>
      </div>

      {/* Perforated deckle-edge divider */}
      <div className="relative my-3.5 flex items-center" aria-hidden="true">
        <span className="absolute -left-6 h-4 w-4 rounded-full bg-surface-card" />
        <span className="w-full border-t border-dashed border-white/25" />
        <span className="absolute -right-6 h-4 w-4 rounded-full bg-surface-card" />
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col">
          <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.04em] text-[#FFDEAD]">
            {formattedDays ? `Dias elegíveis: ${formattedDays}` : `Parceiro ${placeName}`}
          </span>
          {hasBenefitId ? (
            <span className="font-sans text-[11px] text-white/70">
              Benefício #{courtesy.benefit_id.slice(0, 8)}
            </span>
          ) : null}
        </div>

        {onRedeem ? (
          <button
            type="button"
            disabled={isRedeeming || !hasBenefitId}
            onClick={() => onRedeem(courtesy.benefit_id)}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[0.5rem] bg-[#E5A93C] px-3.5 py-2 font-sans text-[13px] font-semibold text-primary shadow-level-1 transition-all hover:bg-[#FFDEAD] active:scale-[0.98] disabled:opacity-50 cursor-pointer"
          >
            {isRedeeming ? "Preparando voucher..." : "Resgatar Cortesia & QR →"}
          </button>
        ) : (
          <Link
            href={voucherHref}
            className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-[0.5rem] bg-[#E5A93C] px-3.5 py-2 font-sans text-[13px] font-semibold text-primary shadow-level-1 transition-all hover:bg-[#FFDEAD] active:scale-[0.98]"
          >
            Resgatar Cortesia &amp; QR →
          </Link>
        )}
      </div>

      {errorMessage ? (
        <div
          role="alert"
          className="mt-3 flex flex-wrap items-center justify-between gap-2 rounded-[0.5rem] border border-[#FFDEAD]/40 bg-black/25 px-3 py-2 font-sans text-[12px] text-[#FFDEAD]"
        >
          <span>{errorMessage}</span>
          <Link href="/vouchers" className="font-semibold underline">
            Abrir Carteira →
          </Link>
        </div>
      ) : null}
    </div>
  );
}
