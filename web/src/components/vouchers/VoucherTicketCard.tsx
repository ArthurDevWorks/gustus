"use client";

import { useState } from "react";
import type { VoucherItem } from "@/lib/api/types";
import { VoucherQrCode } from "./VoucherQrCode";

export interface VoucherTicketCardProps {
  voucher: VoucherItem;
}

function getDaysUntilExpiration(expiresAtIso: string): number {
  const expiresMs = new Date(expiresAtIso).getTime();
  if (Number.isNaN(expiresMs)) {
    return 0;
  }

  return Math.ceil((expiresMs - Date.now()) / (1000 * 60 * 60 * 24));
}

function formatExpirationBadge(voucher: VoucherItem): {
  label: string;
  toneClass: string;
  dotClass: string;
} {
  if (voucher.status === "redeemed") {
    return {
      label: "Utilizado no salão",
      toneClass: "bg-white/15 text-white/90",
      dotClass: "bg-white/70",
    };
  }

  if (voucher.status === "expired" || voucher.status === "cancelled") {
    return {
      label: voucher.status === "cancelled" ? "Cancelado" : "Expirado",
      toneClass: "bg-black/35 text-white/80",
      dotClass: "bg-white/50",
    };
  }

  const days = getDaysUntilExpiration(voucher.expires_at);

  if (days <= 0) {
    return {
      label: "Expira hoje",
      toneClass: "bg-amber-950/50 text-amber-200",
      dotClass: "bg-amber-400",
    };
  }

  if (days === 1) {
    return {
      label: "Válido até amanhã",
      toneClass: "bg-amber-950/50 text-amber-200",
      dotClass: "bg-amber-400",
    };
  }

  return {
    label: `Ativo • ${days} dias`,
    toneClass: "bg-emerald-950/45 text-emerald-200",
    dotClass: "bg-emerald-400",
  };
}

/**
 * Passbook-style perforated voucher ticket with local QR Code, copyable code, and venue actions.
 */
export function VoucherTicketCard({ voucher }: VoucherTicketCardProps) {
  const [copied, setCopied] = useState(false);
  const [highBrightness, setHighBrightness] = useState(false);

  const badge = formatExpirationBadge(voucher);
  const place = voucher.place;
  const benefit = voucher.benefit;
  const whatsappUrl = place?.whatsapp
    ? `https://wa.me/${place.whatsapp}?text=${encodeURIComponent(
        `Olá! Tenho o voucher Gustus ${voucher.code} para ${place.name} e gostaria de confirmar minha mesa.`,
      )}`
    : null;

  const handleCopyCode = async () => {
    if (typeof navigator === "undefined" || !navigator.clipboard) {
      return;
    }

    try {
      await navigator.clipboard.writeText(voucher.code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      // Clipboard API unavailable in restricted contexts.
    }
  };

  return (
    <article
      className={`overflow-hidden rounded-[1rem] border border-border-delicate bg-surface-card transition-shadow ${
        highBrightness ? "shadow-level-3 ring-2 ring-tertiary-accent/40" : "shadow-level-2"
      }`}
    >
      {/* Burgundy Top Ticket Section */}
      <div className="relative overflow-hidden bg-primary-container p-5 text-white md:p-6">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-6 -bottom-8 text-white/10"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" className="h-32 w-32">
            <path d="M8 2h8l1 6a5 5 0 0 1-4 4.9V19h3a1 1 0 1 1 0 2H8a1 1 0 1 1 0-2h3v-6.1A5 5 0 0 1 7 8l1-6Z" />
          </svg>
        </div>

        <div className="relative z-10 mb-3 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/10">
              <svg
                aria-hidden="true"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-4 w-4 text-[#FFDEAD]"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="m5 13 4 4L19 7"
                />
              </svg>
            </span>
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-[#FFDEAD]">
              Voucher Gustus
            </span>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-sans text-[11px] font-semibold ${badge.toneClass}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${badge.dotClass}`} />
            {badge.label}
          </span>
        </div>

        <div className="relative z-10 flex flex-col gap-1">
          <h2 className="font-serif text-[24px] font-semibold leading-8 text-white">
            {place?.name ?? "Parceiro Gustus"}
          </h2>
          {place ? (
            <p className="font-sans text-[13px] text-white/80">
              {place.region_name}
              {place.address ? ` • ${place.address}` : ""}
            </p>
          ) : null}
        </div>

        <div className="relative z-10 mt-4 border-t border-white/15 pt-3.5">
          <span className="block font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[#FFDEAD]/85">
            Cortesia Exclusiva
          </span>
          <p className="mt-0.5 font-serif text-[19px] font-medium leading-6 text-white">
            {benefit?.title ?? "Cortesia do Parceiro"}
          </p>
          {benefit?.rules_text ? (
            <p className="mt-1 font-sans text-[12px] leading-5 text-white/80">
              {benefit.rules_text}
            </p>
          ) : null}
        </div>
      </div>

      {/* Perforated Deckle-Edge Divider */}
      <div
        aria-hidden="true"
        className="relative flex h-6 items-center bg-surface-card"
      >
        <div className="absolute -left-3 h-6 w-6 rounded-full border-r border-border-delicate bg-canvas-cream" />
        <div className="mx-6 w-full border-b-2 border-dashed border-border-delicate" />
        <div className="absolute -right-3 h-6 w-6 rounded-full border-l border-border-delicate bg-canvas-cream" />
      </div>

      {/* QR Presentation Zone */}
      <div className="flex flex-col items-center gap-4 bg-surface-card p-5 text-center md:p-6">
        <div
          className={`flex flex-col items-center rounded-[0.75rem] border border-border-delicate p-4 transition-colors ${
            highBrightness ? "bg-white" : "bg-canvas-cream"
          }`}
        >
          <VoucherQrCode
            value={voucher.qr_token || voucher.code}
            size={176}
            label={`QR Code do voucher ${voucher.code}`}
          />

          <div className="mt-3 flex items-center gap-2 rounded-[0.5rem] border border-border-delicate bg-surface-card px-3 py-1.5">
            <span className="select-all font-mono text-[13px] font-bold tracking-[0.08em] text-primary">
              {voucher.code}
            </span>
            <button
              type="button"
              onClick={() => void handleCopyCode()}
              aria-label="Copiar código do voucher"
              className="inline-flex items-center gap-1 font-sans text-[11px] font-semibold text-secondary hover:text-primary cursor-pointer"
            >
              {copied ? "Copiado!" : "Copiar"}
            </button>
          </div>
        </div>

        <div className="flex flex-col items-center gap-1">
          <p className="font-sans text-[13px] font-medium text-on-surface">
            Apresente este código ou QR Code ao garçom ou maître ao abrir a
            conta.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <span className="font-sans text-[11px] font-semibold text-emerald-800">
              ● Funciona offline • Validação instantânea
            </span>
            <button
              type="button"
              onClick={() => setHighBrightness((prev) => !prev)}
              className="font-sans text-[11px] font-semibold text-secondary underline cursor-pointer"
            >
              {highBrightness
                ? "Modo padrão"
                : "Aumentar contraste para leitura"}
            </button>
          </div>
        </div>

        {place ? (
          <div className="grid w-full grid-cols-1 gap-2 pt-1 sm:grid-cols-3">
            <a
              href={place.waze_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[0.5rem] bg-primary-container px-4 py-2.5 font-sans text-[13px] font-semibold text-white transition-colors hover:bg-primary"
            >
              Como Chegar (Waze)
            </a>
            <a
              href={place.google_maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-[44px] items-center justify-center rounded-[0.5rem] border border-border-delicate bg-canvas-cream px-4 py-2.5 font-sans text-[13px] font-semibold text-on-surface transition-colors hover:bg-surface-cream-hover"
            >
              Google Maps
            </a>
            {whatsappUrl ? (
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[0.5rem] border border-border-delicate bg-canvas-cream px-4 py-2.5 font-sans text-[13px] font-semibold text-primary-container transition-colors hover:bg-wine-soft-tint"
              >
                WhatsApp da Casa
              </a>
            ) : null}
          </div>
        ) : null}
      </div>
    </article>
  );
}
