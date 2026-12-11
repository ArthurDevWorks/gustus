"use client";

import Link from "next/link";
import { Card } from "@/components/ui/Card";
import type { CompanionProfile } from "@/lib/api/types";

export interface CompanionCarouselProps {
  isAuthenticated: boolean;
  isLoadingAuth: boolean;
  isLoadingCompanions: boolean;
  companions: CompanionProfile[];
  selectedCompanionIds: string[];
  errorMessage: string | null;
  onToggleCompanion: (companionId: string) => void;
  onClearCompanions: () => void;
  onOpenNewModal: () => void;
  onOpenEditModal: (companion: CompanionProfile) => void;
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) {
    return "G";
  }

  if (parts.length === 1) {
    return parts[0].slice(0, 2).toUpperCase();
  }

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

/**
 * Horizontal companion selector synced with /api/v1/companions for authenticated users.
 */
export function CompanionCarousel({
  isAuthenticated,
  isLoadingAuth,
  isLoadingCompanions,
  companions,
  selectedCompanionIds,
  errorMessage,
  onToggleCompanion,
  onClearCompanions,
  onOpenNewModal,
  onOpenEditModal,
}: CompanionCarouselProps) {
  const isSoloSelected = selectedCompanionIds.length === 0;
  const experienceBadge =
    selectedCompanionIds.length === 0
      ? "Experiência Individual"
      : selectedCompanionIds.length === 1
        ? "Experiência a Dois"
        : `Grupo (${1 + selectedCompanionIds.length} pessoas)`;

  return (
    <section
      aria-labelledby="companion-carousel-heading"
      className="flex min-w-0 flex-col gap-3"
    >
      <div className="flex flex-col gap-1">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2
            id="companion-carousel-heading"
            className="font-serif text-[20px] font-semibold leading-7 text-primary"
          >
            Quem vai dividir a mesa?
          </h2>
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <span className="rounded-full bg-gold-light-tint px-2.5 py-0.5 font-sans text-[11px] font-semibold text-secondary">
                {experienceBadge}
              </span>
            ) : null}
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-outline">
              Passo 2 de 2
            </span>
          </div>
        </div>
        <p className="font-sans text-[13px] leading-5 text-on-surface-variant">
          Escolha viver uma experiência individual, a dois ou com vários
          acompanhantes. O Gustus cruza restrições alimentares, bebidas
          prediletas e clima ideal de cada perfil selecionado.
        </p>
      </div>

      {isLoadingAuth ? (
        <div className="flex gap-4 overflow-hidden">
          <div className="h-32 w-64 shrink-0 rounded-[1rem] border border-border-delicate bg-surface-card/70 animate-pulse" />
          <div className="h-32 w-52 shrink-0 rounded-[1rem] border border-border-delicate bg-surface-card/70 animate-pulse" />
        </div>
      ) : !isAuthenticated ? (
        <Card className="flex flex-col justify-between gap-4 bg-surface-card sm:flex-row sm:items-center">
          <div className="flex flex-col gap-1">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
              Perfis Personalizados
            </span>
            <p className="font-sans text-[14px] leading-5 text-on-surface">
              Entre ou crie sua conta gratuita para salvar acompanhantes,
              alergias e bebidas favoritas entre suas experiências.
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2.5">
            <Link
              href="/login"
              className="inline-flex items-center justify-center rounded-[0.5rem] border border-secondary-accent px-4 py-2.5 font-sans text-[13px] font-semibold text-secondary transition-colors hover:bg-wine-soft-tint"
            >
              Entrar
            </Link>
            <Link
              href="/cadastro"
              className="inline-flex items-center justify-center rounded-[0.5rem] bg-primary-container px-4 py-2.5 font-sans text-[13px] font-semibold text-white transition-colors hover:bg-primary"
            >
              Criar conta
            </Link>
          </div>
        </Card>
      ) : (
        <div className="flex flex-col gap-2.5">
          {errorMessage ? (
            <p
              role="alert"
              className="rounded-[0.5rem] border border-error/30 bg-wine-soft-tint px-3.5 py-2 font-sans text-[12px] text-error"
            >
              {errorMessage}
            </p>
          ) : null}

          <div className="-mx-5 flex snap-x gap-4 overflow-x-auto px-5 pt-1 pb-3 md:-mx-1 md:px-1">
            <button
              type="button"
              onClick={onClearCompanions}
              aria-pressed={isSoloSelected}
              className={`snap-start flex w-56 shrink-0 flex-col justify-between gap-3 rounded-[1rem] border p-4 text-left shadow-level-1 transition-all duration-150 cursor-pointer ${
                isSoloSelected
                  ? "border-primary-container bg-wine-soft-tint ring-2 ring-primary-container"
                  : "border-border-delicate bg-surface-card hover:bg-surface-cream-hover"
              }`}
            >
              <div className="flex items-center gap-3">
                <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-secondary/15 font-serif text-[15px] font-semibold text-primary">
                  EU
                  {isSoloSelected ? (
                    <span
                      aria-hidden="true"
                      className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-surface-card bg-secondary-accent text-[10px] text-white"
                    >
                      ✓
                    </span>
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="truncate font-sans text-[15px] font-semibold text-primary">
                    Só eu
                  </h3>
                  <p className="truncate font-sans text-[12px] text-secondary">
                    Experiência Individual
                  </p>
                </div>
              </div>
              <p className="font-sans text-[11px] leading-4 text-on-surface-variant">
                Sem acompanhantes — curadoria exclusiva no seu ritmo e paladar.
              </p>
            </button>

            {isLoadingCompanions ? (
              <div className="h-36 w-64 shrink-0 rounded-[1rem] border border-border-delicate bg-surface-card/70 animate-pulse" />
            ) : (
              companions.map((companion) => {
                const isSelected = selectedCompanionIds.includes(companion.id);
                const tags = [
                  ...(companion.food_preferences ?? []),
                  ...companion.drink_preferences,
                  ...companion.dietary_restrictions,
                  ...companion.ambience_preferences,
                ].slice(0, 4);

                return (
                  <div
                    key={companion.id}
                    className={`snap-start flex w-64 shrink-0 flex-col justify-between gap-3 rounded-[1rem] border p-4 shadow-level-1 transition-all duration-150 ${
                      isSelected
                        ? "border-primary-container bg-wine-soft-tint ring-2 ring-primary-container"
                        : "border-border-delicate bg-surface-card hover:bg-surface-cream-hover"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onToggleCompanion(companion.id)}
                        aria-pressed={isSelected}
                        className="flex min-w-0 flex-1 items-center gap-3 text-left cursor-pointer"
                      >
                        <div className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary-container font-serif text-[15px] font-semibold text-white shadow-level-1">
                          {getInitials(companion.name)}
                          {isSelected ? (
                            <span
                              aria-hidden="true"
                              className="absolute -right-1 -bottom-1 flex h-5 w-5 items-center justify-center rounded-full border-2 border-surface-card bg-secondary-accent text-[10px] text-white"
                            >
                              ✓
                            </span>
                          ) : null}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="truncate font-sans text-[15px] font-semibold text-primary">
                            {companion.name}
                          </h3>
                          <p className="truncate font-sans text-[12px] text-secondary">
                            {companion.relationship_label || "Convidado(a)"}
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenEditModal(companion)}
                        className="shrink-0 rounded-full border border-border-delicate bg-canvas-cream px-2.5 py-1 font-sans text-[11px] font-semibold text-on-surface-variant hover:border-primary-container hover:text-primary-container cursor-pointer"
                      >
                        Editar
                      </button>
                    </div>

                    <div className="flex flex-col gap-1.5">
                      <div className="flex flex-wrap gap-1.5">
                        {tags.length > 0 ? (
                          tags.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center rounded-full bg-gold-light-tint px-2.5 py-0.5 font-sans text-[11px] font-semibold text-on-surface-variant"
                            >
                              {tag}
                            </span>
                          ))
                        ) : (
                          <span className="font-sans text-[11px] text-outline">
                            Adicione gostos e preferências
                          </span>
                        )}
                      </div>
                      {companion.taste_notes ? (
                        <p className="line-clamp-1 font-sans text-[11px] text-on-surface-variant/85">
                          “{companion.taste_notes}”
                        </p>
                      ) : null}
                    </div>
                  </div>
                );
              })
            )}

            <button
              type="button"
              onClick={onOpenNewModal}
              className="snap-start group flex w-52 shrink-0 flex-col items-center justify-center gap-2 rounded-[1rem] border border-dashed border-border-delicate bg-surface-card p-4 text-center transition-colors hover:border-primary-container hover:bg-wine-soft-tint cursor-pointer"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-wine-soft-tint font-sans text-[22px] font-semibold text-primary-container transition-transform group-hover:scale-105">
                +
              </span>
              <div>
                <span className="block font-sans text-[14px] font-semibold text-primary">
                  Novo Acompanhante
                </span>
                <span className="block font-sans text-[11px] text-on-surface-variant">
                  Vincule em 1 toque
                </span>
              </div>
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
