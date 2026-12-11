"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatDossierAudienceLabel } from "@/lib/dossier/companions";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { CpfRedeemModal } from "@/components/vouchers/CpfRedeemModal";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api/client";
import type {
  Dossier,
  OutingDossierPayload,
  RedeemVoucherResponse,
  RegionItem,
} from "@/lib/api/types";
import { redeemVoucher } from "@/lib/api/vouchers";
import { CourtesyHighlightCard } from "./CourtesyHighlightCard";

export interface OutingDossierViewProps {
  dossier: Dossier;
  payload?: OutingDossierPayload;
  regions?: RegionItem[];
  selectedRegionId?: number | null;
  onSelectRegion?: (regionId: number | null) => void;
  onGenerateNew?: () => void;
  isGeneratingNew?: boolean;
  onRedeemBenefit?: (benefitId: string) => void;
}

interface PendingRedeemTarget {
  benefitId: string;
  benefitTitle: string;
  placeName: string;
}

interface RedeemErrorState {
  benefitId: string;
  message: string;
  isConflict: boolean;
}

function formatPriceTier(tier: number): string {
  const clamped = Math.min(4, Math.max(1, tier));

  return "$".repeat(clamped);
}

function formatTagLabel(tag: string): string {
  return tag
    .split("-")
    .map((part) => (part ? part[0].toUpperCase() + part.slice(1) : ""))
    .join(" ");
}

/**
 * Full interactive Modo Sair dossier view matching DESIGN.md and code_3.html hierarchy.
 */
export function OutingDossierView({
  dossier,
  payload,
  regions = [],
  selectedRegionId = null,
  onSelectRegion,
  onGenerateNew,
  isGeneratingNew = false,
  onRedeemBenefit,
}: OutingDossierViewProps) {
  const router = useRouter();
  const { user, updateUser } = useAuth();
  const [redeemingBenefitId, setRedeemingBenefitId] = useState<string | null>(
    null,
  );
  const [pendingModalTarget, setPendingModalTarget] =
    useState<PendingRedeemTarget | null>(null);
  const [redeemError, setRedeemError] = useState<RedeemErrorState | null>(null);

  const resolvedPayload =
    payload ?? (dossier.generated_payload as OutingDossierPayload);
  const { primary, alternatives } = resolvedPayload;

  const handleStartRedeem = async (target: PendingRedeemTarget) => {
    if (onRedeemBenefit) {
      onRedeemBenefit(target.benefitId);
      return;
    }

    if (!target.benefitId) {
      return;
    }

    setRedeemError(null);

    if (!user) {
      router.push("/login");
      return;
    }

    if (!user.has_cpf) {
      setPendingModalTarget(target);
      return;
    }

    setRedeemingBenefitId(target.benefitId);

    try {
      const response = await redeemVoucher({ benefit_id: target.benefitId });
      updateUser(response.user);
      router.push("/vouchers");
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 401) {
          router.push("/login");
          return;
        }

        const fieldMessage =
          error.errors?.cpf?.[0] ?? error.errors?.benefit_id?.[0];
        setRedeemError({
          benefitId: target.benefitId,
          message: fieldMessage || error.message,
          isConflict: error.status === 409,
        });
      } else {
        setRedeemError({
          benefitId: target.benefitId,
          message: "Não foi possível emitir seu voucher no momento.",
          isConflict: false,
        });
      }
    } finally {
      setRedeemingBenefitId(null);
    }
  };

  const handleModalRedeemed = (response: RedeemVoucherResponse) => {
    updateUser(response.user);
    setPendingModalTarget(null);
    router.push("/vouchers");
  };

  const menuCourses = [
    {
      key: "starter",
      label: primary.suggested_menu.starter.label || "Entrada",
      item: primary.suggested_menu.starter,
    },
    {
      key: "main_course",
      label: primary.suggested_menu.main_course.label || "Prato Principal",
      item: primary.suggested_menu.main_course,
    },
    {
      key: "beverage",
      label: primary.suggested_menu.beverage.label || "Harmonização",
      item: primary.suggested_menu.beverage,
    },
  ];

  const availableDrinks = (primary.available_beverages ?? []).filter(
    (item) => item.kind === "drink",
  );
  const availableOriginals = (primary.available_beverages ?? []).filter(
    (item) => item.kind !== "drink",
  );

  return (
    <div className="flex min-w-0 flex-col gap-8">
      <section className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-gold-light-tint px-3 py-1">
              <span
                aria-hidden="true"
                className="h-1.5 w-1.5 rounded-full bg-tertiary-accent"
              />
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                Dossiê Curado • Modo Sair
              </span>
            </div>

            <span className="rounded-full border border-border-delicate bg-surface-card px-2.5 py-1 font-sans text-[11px] font-semibold text-secondary">
              {resolvedPayload.city_name} • {resolvedPayload.state_uf}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <span className="font-sans text-[12px] font-semibold text-on-surface-variant">
              {formatDossierAudienceLabel(dossier)}
            </span>

            {onGenerateNew ? (
              <button
                type="button"
                disabled={isGeneratingNew}
                onClick={onGenerateNew}
                className="rounded-full border border-border-delicate bg-surface-card px-3.5 py-1.5 font-sans text-[12px] font-semibold text-primary-container transition-colors hover:bg-wine-soft-tint disabled:opacity-50 cursor-pointer"
              >
                {isGeneratingNew
                  ? "Atualizando roteiro..."
                  : "Gerar nova seleção"}
              </button>
            ) : null}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <h1 className="font-serif text-[28px] font-medium leading-9 text-primary md:text-[36px] md:leading-[44px]">
            {resolvedPayload.occasion_headline}
          </h1>

          <p className="font-sans text-[14px] leading-6 text-on-surface-variant">
            {dossier.occasion_context ||
              "Curadoria geográfica com reserva ágil, clima intimista e cortesia exclusiva nos parceiros da região."}
          </p>

          {resolvedPayload.applied_dietary_filters.length > 0 ? (
            <div className="mt-1 flex flex-wrap items-center gap-2">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                Filtros aplicados:
              </span>
              {resolvedPayload.applied_dietary_filters.map((filter) => (
                <span
                  key={filter}
                  className="rounded-full bg-wine-soft-tint px-2.5 py-0.5 font-sans text-[11px] font-semibold text-primary-container"
                >
                  {filter}
                </span>
              ))}
            </div>
          ) : null}
        </div>

        {regions.length > 0 && onSelectRegion ? (
          <div className="flex flex-col gap-2 pt-1">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-outline">
              Filtrar por região
            </span>
            <div className="flex flex-wrap gap-2">
              <Chip
                active={selectedRegionId === null}
                showAccentDot
                onClick={() => onSelectRegion(null)}
                className="py-2 px-3.5 text-[12px]"
              >
                Todas as regiões
              </Chip>
              {regions.map((region) => (
                <Chip
                  key={region.id}
                  active={selectedRegionId === region.id}
                  showAccentDot
                  onClick={() => onSelectRegion(region.id)}
                  className="py-2 px-3.5 text-[12px]"
                >
                  {region.name}
                </Chip>
              ))}
            </div>
          </div>
        ) : null}
      </section>

      <section aria-labelledby="primary-pick-heading" className="flex flex-col gap-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-2 font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-secondary">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-secondary-accent"
            />
            Seleção Exclusiva #1
          </span>
          <div className="flex flex-wrap items-center gap-2">
            {resolvedPayload.generation_source === "llm" ? (
              <span className="rounded-full bg-gold-light-tint px-2.5 py-0.5 font-sans text-[11px] font-semibold text-secondary">
                Curadoria IA
              </span>
            ) : null}
            <span className="rounded-full bg-wine-soft-tint px-2.5 py-0.5 font-sans text-[11px] font-semibold text-primary-container">
              Parceiro Oficial
            </span>
          </div>
        </div>

        <article className="overflow-hidden rounded-[1rem] border border-border-delicate bg-surface-card shadow-level-2">
          {/* Editorial Media Header with Wine Vignette */}
          <div
            className="relative flex min-h-[220px] flex-col justify-between bg-gradient-to-br from-primary-container via-primary to-[#1E1E24] p-5 text-white md:p-7"
            style={
              primary.image_url
                ? {
                    backgroundImage: `linear-gradient(to top, rgba(42, 0, 6, 0.94), rgba(74, 14, 23, 0.65), rgba(30, 30, 36, 0.4)), url(${primary.image_url})`,
                    backgroundSize: "cover",
                    backgroundPosition: "center",
                  }
                : undefined
            }
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-black/35 px-3 py-1 backdrop-blur-md">
                <span aria-hidden="true" className="text-[13px] text-[#E5A93C]">
                  ★
                </span>
                <span className="font-sans text-[12px] font-semibold text-white">
                  {primary.rating.toFixed(1)}
                </span>
                <span className="font-sans text-[11px] text-white/75">
                  • {formatPriceTier(primary.price_tier)}
                </span>
              </div>

              <div className="inline-flex items-center gap-1.5 rounded-full bg-surface-card/95 px-3 py-1 font-sans text-[12px] font-semibold text-primary shadow-level-1">
                <span>
                  {primary.distance_km.toFixed(1)} km •{" "}
                  {primary.estimated_drive_minutes} min
                </span>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-1.5">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-[#FFDEAD]">
                {primary.cuisine_type}
              </span>

              <h2
                id="primary-pick-heading"
                className="font-serif text-[26px] font-semibold leading-8 text-white md:text-[32px] md:leading-10"
              >
                {primary.name}
              </h2>

              <p className="font-sans text-[13px] leading-5 text-white/90">
                {primary.region_name} • {primary.address}
              </p>

              {primary.ambience_tags.length > 0 ? (
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {primary.ambience_tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-sans text-[11px] font-medium text-white/90"
                    >
                      {formatTagLabel(tag)}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
          </div>

          {/* Core Body */}
          <div className="flex flex-col gap-5 p-5 md:p-6">
            <div className="flex flex-col gap-1.5 rounded-[0.75rem] bg-wine-soft-tint p-4">
              <span className="font-sans text-[12px] font-bold uppercase tracking-[0.04em] text-primary">
                Por que ir aqui nesta ocasião
              </span>
              <p className="font-sans text-[14px] leading-6 text-on-surface-variant">
                {primary.why_go_here}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2">
                <h3 className="font-serif text-[20px] font-semibold text-primary">
                  O que pedir
                </h3>
                <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                  {primary.section_subtitle || "Sugestão do Sommelier"}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-2.5 md:grid-cols-3">
                {menuCourses.map(({ key, label, item }) => (
                  <div
                    key={key}
                    className="flex flex-col gap-1 rounded-[0.75rem] border border-border-delicate bg-canvas-cream p-3.5"
                  >
                    <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                      {label}
                    </span>
                    <span className="font-serif text-[16px] font-semibold leading-5 text-primary">
                      {item.title}
                    </span>
                    <p className="font-sans text-[12px] leading-5 text-on-surface-variant">
                      {item.note}
                    </p>
                  </div>
                ))}
              </div>

              {availableDrinks.length > 0 || availableOriginals.length > 0 ? (
                <div className="flex flex-col gap-2.5 rounded-[0.75rem] border border-border-delicate bg-canvas-cream/70 p-3.5">
                  {availableDrinks.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                        Drinks disponíveis na casa:
                      </span>
                      {availableDrinks.map((drink) => (
                        <Link
                          key={drink.slug}
                          href={`/bebidas/${drink.slug}`}
                          className="rounded-full border border-border-delicate bg-surface-card px-2.5 py-0.5 font-sans text-[12px] font-semibold text-primary-container transition-colors hover:border-primary-container hover:bg-wine-soft-tint"
                        >
                          {drink.name} →
                        </Link>
                      ))}
                    </div>
                  ) : null}

                  {availableOriginals.length > 0 ? (
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                        Rótulos &amp; doses (cowboy / gelo):
                      </span>
                      {availableOriginals.map((orig) => (
                        <Link
                          key={orig.slug}
                          href={`/bebidas/${orig.slug}`}
                          className="rounded-full border border-border-delicate bg-gold-light-tint/70 px-2.5 py-0.5 font-sans text-[12px] font-semibold text-primary transition-colors hover:border-secondary"
                        >
                          {orig.name} →
                        </Link>
                      ))}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            <CourtesyHighlightCard
              courtesy={primary.courtesy}
              placeName={primary.name}
              isRedeeming={redeemingBenefitId === primary.courtesy.benefit_id}
              errorMessage={
                redeemError?.benefitId === primary.courtesy.benefit_id
                  ? redeemError.message
                  : null
              }
              onRedeem={(benefitId) =>
                void handleStartRedeem({
                  benefitId,
                  benefitTitle: primary.courtesy.title,
                  placeName: primary.name,
                })
              }
            />

            {/* Quick Reserve & Route Actions */}
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              <a
                href={primary.actions.whatsapp_reservation_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[0.5rem] bg-primary-container px-4 py-3 font-sans text-[14px] font-semibold text-white shadow-level-1 transition-all hover:bg-primary active:scale-[0.98]"
              >
                Reservar Mesa (WhatsApp)
              </a>

              <a
                href={primary.actions.waze_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[0.5rem] border border-border-delicate bg-canvas-cream px-4 py-3 font-sans text-[14px] font-semibold text-on-surface transition-colors hover:bg-surface-cream-hover"
              >
                Abrir no Waze →
              </a>

              <a
                href={primary.actions.google_maps_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[0.5rem] border border-border-delicate bg-canvas-cream px-4 py-3 font-sans text-[14px] font-semibold text-on-surface transition-colors hover:bg-surface-cream-hover"
              >
                Google Maps →
              </a>
            </div>

            <div className="flex items-center justify-between border-t border-border-delicate pt-3">
              <span className="font-sans text-[12px] text-on-surface-variant">
                Dossiê salvo na sua conta Gustus
              </span>
              <Link
                href={`/dossie/${dossier.id}`}
                className="font-sans text-[12px] font-semibold text-primary-container hover:underline"
              >
                Link direto do dossiê →
              </Link>
            </div>
          </div>
        </article>
      </section>

      {alternatives.length > 0 ? (
        <section
          aria-labelledby="alternatives-heading"
          className="flex flex-col gap-3"
        >
          <div className="flex items-end justify-between gap-2">
            <div>
              <h2
                id="alternatives-heading"
                className="font-serif text-[22px] font-medium text-primary"
              >
                Outras Opções Curadas
              </h2>
              <p className="font-sans text-[13px] text-on-surface-variant">
                Alternativas igualmente compatíveis com o perfil escolhido
              </p>
            </div>
            <span className="font-sans text-[12px] font-semibold text-secondary">
              {alternatives.length}{" "}
              {alternatives.length === 1 ? "opção" : "opções"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {alternatives.map((alt) => (
              <Card
                key={alt.place_id}
                className="flex flex-col justify-between gap-4 rounded-[1rem]"
              >
                <div className="flex flex-col gap-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex h-6 items-center rounded-md bg-primary-container px-2 font-sans text-[11px] font-bold text-white">
                        #{alt.rank}
                      </span>
                      <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.04em] text-secondary">
                        {alt.region_name}
                      </span>
                    </div>

                    <span className="font-sans text-[12px] font-semibold text-on-surface">
                      ★ {alt.rating.toFixed(1)} • {alt.distance_km.toFixed(1)} km
                    </span>
                  </div>

                  <h3 className="font-serif text-[20px] font-semibold text-primary">
                    {alt.name}
                  </h3>

                  <p className="font-sans text-[12px] font-medium text-secondary">
                    {alt.cuisine_type} • {alt.address}
                  </p>

                  <p className="font-sans text-[13px] leading-5 text-on-surface-variant">
                    {alt.why_go_here}
                  </p>

                  <div className="mt-1 rounded-[0.5rem] bg-gold-light-tint px-3 py-2">
                    <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.04em] text-secondary">
                      Cortesia:
                    </span>{" "}
                    <span className="font-sans text-[12px] font-semibold text-primary">
                      {alt.courtesy.title}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-2 border-t border-border-delicate pt-3">
                  <div className="flex flex-wrap gap-2">
                    <a
                      href={alt.actions.whatsapp_reservation_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-sans text-[12px] font-semibold text-primary-container hover:underline"
                    >
                      Reservar →
                    </a>
                    <a
                      href={alt.actions.google_maps_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-sans text-[12px] font-semibold text-on-surface-variant hover:underline"
                    >
                      Maps
                    </a>
                    <a
                      href={alt.actions.waze_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-sans text-[12px] font-semibold text-on-surface-variant hover:underline"
                    >
                      Waze
                    </a>
                  </div>

                  <button
                    type="button"
                    disabled={
                      redeemingBenefitId === alt.courtesy.benefit_id ||
                      !alt.courtesy.benefit_id
                    }
                    onClick={() =>
                      void handleStartRedeem({
                        benefitId: alt.courtesy.benefit_id,
                        benefitTitle: alt.courtesy.title,
                        placeName: alt.name,
                      })
                    }
                    className="font-sans text-[12px] font-semibold text-secondary hover:underline disabled:opacity-50 cursor-pointer"
                  >
                    {redeemingBenefitId === alt.courtesy.benefit_id
                      ? "Emitindo voucher..."
                      : "Resgatar cortesia"}
                  </button>
                </div>

                {redeemError?.benefitId === alt.courtesy.benefit_id ? (
                  <div
                    role="alert"
                    className="flex flex-wrap items-center justify-between gap-2 rounded-[0.5rem] border border-error/30 bg-wine-soft-tint px-3 py-2 font-sans text-[12px] text-error"
                  >
                    <span>{redeemError.message}</span>
                    {redeemError.isConflict ? (
                      <Link
                        href="/vouchers"
                        className="font-semibold text-primary-container underline"
                      >
                        Ver Carteira →
                      </Link>
                    ) : null}
                  </div>
                ) : null}
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      {pendingModalTarget ? (
        <CpfRedeemModal
          benefitId={pendingModalTarget.benefitId}
          benefitTitle={pendingModalTarget.benefitTitle}
          placeName={pendingModalTarget.placeName}
          onClose={() => setPendingModalTarget(null)}
          onRedeemed={handleModalRedeemed}
        />
      ) : null}
    </div>
  );
}
