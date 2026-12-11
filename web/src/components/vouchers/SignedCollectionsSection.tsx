"use client";

import Link from "next/link";
import { Card } from "@/components/ui/Card";
import type { SignedCollection } from "@/lib/api/types";

export interface SignedCollectionsSectionProps {
  collections: SignedCollection[];
  isLoading?: boolean;
  onRedeemBenefit?: (benefitId: string, placeName: string, benefitTitle: string) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

/**
 * Editorial showcase of Signed Collections authored by local DF sommeliers and mixologists.
 */
export function SignedCollectionsSection({
  collections,
  isLoading = false,
  onRedeemBenefit,
}: SignedCollectionsSectionProps) {
  return (
    <section
      aria-labelledby="signed-collections-heading"
      className="flex flex-col gap-4"
    >
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary">
            Curadoria Autoral
          </span>
          <h2
            id="signed-collections-heading"
            className="font-serif text-[22px] font-medium text-primary"
          >
            Coleções Assinadas
          </h2>
        </div>

        <Link
          href="/modo-sair"
          className="font-sans text-[13px] font-semibold text-secondary hover:underline"
        >
          Explorar no Modo Sair →
        </Link>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="h-64 animate-pulse rounded-[1rem] bg-surface-cream-hover" />
          <div className="h-64 animate-pulse rounded-[1rem] bg-surface-cream-hover" />
        </div>
      ) : collections.length === 0 ? (
        <Card className="rounded-[1rem]">
          <p className="font-sans text-[14px] text-on-surface-variant">
            Nenhuma coleção assinada disponível para a cidade ativa no momento.
          </p>
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
          {collections.map((collection) => (
            <article
              key={collection.id}
              className="flex flex-col overflow-hidden rounded-[1rem] border border-border-delicate bg-surface-card shadow-level-1"
            >
              {/* Editorial Header */}
              <div className="relative flex flex-col justify-between gap-4 bg-gradient-to-br from-primary-container via-primary to-[#1E1E24] p-5 text-white">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-white/15 px-2.5 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-[#FFDEAD]">
                    {collection.curator?.specialty ?? "Roteiro Curado"}
                  </span>

                  <span className="rounded-full bg-black/35 px-2.5 py-1 font-sans text-[11px] font-semibold text-white/90">
                    {collection.places_count}{" "}
                    {collection.places_count === 1 ? "local" : "locais"} •{" "}
                    {collection.benefits_count}{" "}
                    {collection.benefits_count === 1 ? "cortesia" : "cortesias"}
                  </span>
                </div>

                <div>
                  <h3 className="font-serif text-[21px] font-semibold leading-7 text-white">
                    {collection.title}
                  </h3>
                  {collection.subtitle ? (
                    <p className="mt-1 font-sans text-[13px] leading-5 text-white/85">
                      {collection.subtitle}
                    </p>
                  ) : null}
                </div>

                {collection.curator ? (
                  <div className="flex items-center gap-3 border-t border-white/15 pt-3">
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[#E5A93C]/50 bg-white/10 font-serif text-[13px] font-semibold text-[#FFDEAD]">
                      {getInitials(collection.curator.display_name)}
                    </div>
                    <div className="flex min-w-0 flex-col">
                      <span className="truncate font-sans text-[13px] font-semibold text-white">
                        {collection.curator.display_name}
                      </span>
                      {collection.curator.social_handle ? (
                        <span className="font-sans text-[11px] text-white/75">
                          {collection.curator.social_handle}
                        </span>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>

              {/* Ordered Establishments List */}
              <div className="flex flex-1 flex-col divide-y divide-border-delicate p-4">
                {collection.places.map((place, index) => (
                  <div
                    key={place.id}
                    className="flex flex-col gap-1.5 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span className="mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-wine-soft-tint font-sans text-[11px] font-bold text-primary-container">
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <h4 className="font-serif text-[16px] font-semibold text-primary">
                            {place.name}
                          </h4>
                          <p className="font-sans text-[12px] text-on-surface-variant">
                            {place.region_name}
                            {place.cuisine_type
                              ? ` • ${place.cuisine_type}`
                              : ""}
                            {place.rating !== null
                              ? ` • ★ ${place.rating.toFixed(1)}`
                              : ""}
                          </p>
                        </div>
                      </div>

                      {place.active_benefit && onRedeemBenefit ? (
                        <button
                          type="button"
                          onClick={() =>
                            onRedeemBenefit(
                              place.active_benefit!.id,
                              place.name,
                              place.active_benefit!.title,
                            )
                          }
                          className="shrink-0 rounded-[0.5rem] border border-primary-container/25 bg-wine-soft-tint px-2.5 py-1 font-sans text-[11px] font-semibold text-primary-container transition-colors hover:bg-primary-container hover:text-white cursor-pointer"
                        >
                          Resgatar
                        </button>
                      ) : null}
                    </div>

                    {place.active_benefit ? (
                      <div className="ml-7 rounded-[0.5rem] bg-gold-light-tint px-2.5 py-1.5 font-sans text-[12px] font-medium text-primary">
                        <span className="font-semibold text-secondary">
                          Cortesia:
                        </span>{" "}
                        {place.active_benefit.title}
                      </div>
                    ) : (
                      <span className="ml-7 font-sans text-[11px] text-on-surface-variant">
                        Adega / Empório parceiro para compras do Modo Casa
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
