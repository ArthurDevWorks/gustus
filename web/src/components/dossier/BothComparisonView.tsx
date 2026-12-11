"use client";

import Link from "next/link";
import { useState } from "react";
import { Card } from "@/components/ui/Card";
import type {
  BothDossierPayload,
  Dossier,
  HomeDossierPayload,
  OutingDossierPayload,
} from "@/lib/api/types";
import { formatDossierAudienceLabel } from "@/lib/dossier/companions";
import { HomeDossierView } from "./HomeDossierView";
import { OutingDossierView } from "./OutingDossierView";

export interface BothComparisonViewProps {
  dossierId: string;
  home: HomeDossierPayload;
  out: OutingDossierPayload;
  dossier?: Dossier;
  onRedeemBenefit?: (benefitId: string) => void;
}

type ActiveComparisonTab = "out" | "home";

/**
 * Dual-mode comparison view rendering mobile segmented toggle and desktop side-by-side comparison.
 */
export function BothComparisonView({
  dossierId,
  home,
  out,
  dossier,
  onRedeemBenefit,
}: BothComparisonViewProps) {
  const [activeTab, setActiveTab] = useState<ActiveComparisonTab>("out");

  const resolvedDossier: Dossier = dossier ?? {
    id: dossierId,
    mode: "both",
    companion_id: null,
    companion: null,
    occasion_context: null,
    generated_payload: { home, out } satisfies BothDossierPayload,
    created_at: null,
  };

  return (
    <div className="flex min-w-0 flex-col gap-8">
      <header className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-gold-light-tint px-3 py-1">
            <span
              aria-hidden="true"
              className="h-1.5 w-1.5 rounded-full bg-tertiary-accent"
            />
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
              Dossiê Duplo • Comparativo
            </span>
          </div>

          <span className="font-sans text-[12px] font-semibold text-on-surface-variant">
            {formatDossierAudienceLabel(resolvedDossier)}
          </span>
        </div>

        <h1 className="font-serif text-[28px] font-medium leading-9 text-primary md:text-[36px] md:leading-[44px]">
          Sair de Casa ou Cozinhar em Casa?
        </h1>

        <p className="max-w-2xl font-sans text-[14px] leading-6 text-on-surface-variant">
          {resolvedDossier.occasion_context ||
            "Compare lado a lado a melhor reserva em parceiro selecionado e um menu artesanal em 3 tempos para decidir no seu ritmo."}
        </p>

        {/* Mobile Dual-Mode Segmented Toggle (< lg) */}
        <div
          role="tablist"
          aria-label="Alternar entre Modo Sair e Modo Casa"
          className="relative mt-2 grid grid-cols-2 rounded-full border border-border-delicate bg-surface-cream-hover p-1 lg:hidden"
        >
          <span
            aria-hidden="true"
            className={`pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-surface-card shadow-level-1 transition-transform duration-200 ${
              activeTab === "home" ? "translate-x-full" : "translate-x-0"
            }`}
          />

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "out"}
            onClick={() => setActiveTab("out")}
            className={`relative z-10 min-h-[42px] rounded-full px-3 font-sans text-[13px] font-semibold transition-colors cursor-pointer ${
              activeTab === "out"
                ? "text-primary-container"
                : "text-on-surface-variant"
            }`}
          >
            Modo Sair
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "home"}
            onClick={() => setActiveTab("home")}
            className={`relative z-10 min-h-[42px] rounded-full px-3 font-sans text-[13px] font-semibold transition-colors cursor-pointer ${
              activeTab === "home"
                ? "text-primary-container"
                : "text-on-surface-variant"
            }`}
          >
            Modo Casa
          </button>
        </div>
      </header>

      {/* Desktop Side-by-Side Executive Comparison (lg:grid-cols-2) */}
      <section
        aria-label="Comparativo lado a lado"
        className="hidden lg:grid lg:grid-cols-2 lg:gap-6"
      >
        <Card className="flex flex-col justify-between gap-4 rounded-[1rem] border-primary-container/25">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-gold-light-tint px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                Plano A • Modo Sair
              </span>
              <span className="font-sans text-[12px] font-semibold text-primary">
                ★ {out.primary.rating.toFixed(1)} •{" "}
                {out.primary.distance_km.toFixed(1)} km
              </span>
            </div>

            <div>
              <h2 className="font-serif text-[24px] font-semibold leading-8 text-primary">
                {out.primary.name}
              </h2>
              <p className="font-sans text-[13px] font-medium text-secondary">
                {out.primary.region_name} • {out.primary.cuisine_type}
              </p>
            </div>

            <p className="font-sans text-[13px] leading-6 text-on-surface-variant">
              {out.primary.why_go_here}
            </p>

            <div className="rounded-[0.75rem] bg-primary-container p-3.5 text-white">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-[#E5A93C]">
                Cortesia Exclusiva
              </span>
              <p className="mt-0.5 font-serif text-[16px] font-semibold">
                {out.primary.courtesy.title}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-border-delicate pt-3">
            <a
              href={out.primary.actions.whatsapp_reservation_url}
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans text-[13px] font-semibold text-primary-container hover:underline"
            >
              Reservar mesa no WhatsApp →
            </a>
            <a
              href="#full-out-dossier"
              className="font-sans text-[13px] font-semibold text-secondary hover:underline"
            >
              Ver detalhes completos ↓
            </a>
          </div>
        </Card>

        <Card className="flex flex-col justify-between gap-4 rounded-[1rem] border-primary-container/25">
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-2">
              <span className="rounded-full bg-wine-soft-tint px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-primary-container">
                Plano B • Modo Casa
              </span>
              <span className="font-sans text-[12px] font-semibold text-primary">
                {home.prep_time_minutes} min • {home.servings} porções
              </span>
            </div>

            <div>
              <h2 className="font-serif text-[24px] font-semibold leading-8 text-primary">
                {home.dossier_title}
              </h2>
              <p className="font-sans text-[13px] font-medium text-secondary">
                {home.menu.main_course.title}
              </p>
            </div>

            <p className="font-sans text-[13px] leading-6 text-on-surface-variant">
              {home.menu.starter.title} • {home.menu.dessert.title}
            </p>

            <div className="rounded-[0.75rem] bg-gold-light-tint p-3.5">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                Harmonização Curada
              </span>
              <p className="mt-0.5 font-serif text-[16px] font-semibold text-primary-container">
                {home.beverage_pairing.label}
              </p>
              <p className="font-sans text-[12px] text-on-surface-variant">
                Entrega pela {home.beverage_pairing.partner_store_name}
              </p>
            </div>
          </div>

          <div className="flex items-center justify-between border-t border-border-delicate pt-3">
            <Link
              href={`/bebidas/${home.beverage_pairing.beverage_slug}`}
              className="font-sans text-[13px] font-semibold text-primary-container hover:underline"
            >
              Abrir guia da bebida →
            </Link>
            <a
              href="#full-home-dossier"
              className="font-sans text-[13px] font-semibold text-secondary hover:underline"
            >
              Ver detalhes completos ↓
            </a>
          </div>
        </Card>
      </section>

      {/* Mobile Tabbed Full Views (kept mounted to preserve interactive state) */}
      <div className="lg:hidden">
        <div className={activeTab === "out" ? "block" : "hidden"}>
          <OutingDossierView
            dossier={resolvedDossier}
            payload={out}
            onRedeemBenefit={onRedeemBenefit}
          />
        </div>

        <div className={activeTab === "home" ? "block" : "hidden"}>
          <HomeDossierView dossier={resolvedDossier} payload={home} />
        </div>
      </div>

      {/* Desktop Full Views for Both Options */}
      <div className="hidden lg:flex lg:flex-col lg:gap-12">
        <section
          id="full-out-dossier"
          className="scroll-mt-24 border-t border-border-delicate pt-8"
        >
          <OutingDossierView
            dossier={resolvedDossier}
            payload={out}
            onRedeemBenefit={onRedeemBenefit}
          />
        </section>

        <section
          id="full-home-dossier"
          className="scroll-mt-24 border-t border-border-delicate pt-8"
        >
          <HomeDossierView dossier={resolvedDossier} payload={home} />
        </section>
      </div>
    </div>
  );
}
