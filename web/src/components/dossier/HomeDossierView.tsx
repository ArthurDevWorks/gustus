"use client";

import Link from "next/link";
import { useState } from "react";
import type {
  Dossier,
  DossierCourse,
  HomeDossierPayload,
} from "@/lib/api/types";
import { BEVERAGE_CATEGORY_LABELS } from "@/components/beverages/BeverageGuideClient";
import { Card } from "@/components/ui/Card";
import { formatDossierAudienceLabel } from "@/lib/dossier/companions";
import { CourseRecipeModal } from "./CourseRecipeModal";
import { ShoppingChecklist } from "./ShoppingChecklist";

export interface HomeDossierViewProps {
  dossier: Dossier;
  payload?: HomeDossierPayload;
  onGenerateNew?: () => void;
  isGeneratingNew?: boolean;
}

interface ActiveCourseState {
  label: string;
  course: DossierCourse;
}

/**
 * Full interactive Modo Casa dossier view matching DESIGN.md and code_2.html hierarchy.
 */
export function HomeDossierView({
  dossier,
  payload: payloadOverride,
  onGenerateNew,
  isGeneratingNew = false,
}: HomeDossierViewProps) {
  const [activeCourse, setActiveCourse] = useState<ActiveCourseState | null>(
    null,
  );

  const payload =
    payloadOverride ?? (dossier.generated_payload as HomeDossierPayload);
  const pairing = payload.beverage_pairing;
  const atmosphere = payload.atmosphere;

  const courses: Array<{ key: string; label: string; course: DossierCourse }> =
    [
      { key: "starter", label: "Entrada", course: payload.menu.starter },
      {
        key: "main_course",
        label: "Prato Principal",
        course: payload.menu.main_course,
      },
      { key: "dessert", label: "Sobremesa", course: payload.menu.dessert },
    ];

  const spotifyUrl = `https://open.spotify.com/search/${encodeURIComponent(
    atmosphere.spotify_query,
  )}`;
  const appleMusicUrl = `https://music.apple.com/search?term=${encodeURIComponent(
    atmosphere.apple_music_query,
  )}`;

  return (
    <div className="flex min-w-0 flex-col gap-8">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center gap-2 rounded-full bg-gold-light-tint px-3 py-1">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-secondary-accent"
          />
          <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
            Dossiê Curado • Modo Casa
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
              {isGeneratingNew ? "Gerando novo menu..." : "Gerar nova curadoria"}
            </button>
          ) : null}
        </div>
      </div>

      <section className="rounded-[1rem] bg-primary-container p-6 text-white shadow-level-2 md:p-8">
        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {payload.dietary_badges.map((badge) => (
              <span
                key={badge}
                className="rounded-full bg-white/15 px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.04em] text-white"
              >
                {badge}
              </span>
            ))}
            <span className="font-sans text-[12px] font-semibold text-[#FFDEAD]">
              • {payload.prep_time_minutes} min preparo total
            </span>
          </div>

          <h1 className="font-serif text-[28px] font-medium leading-9 text-white md:text-[38px] md:leading-[46px]">
            {payload.dossier_title}
          </h1>

          <p className="max-w-2xl font-sans text-[14px] leading-6 text-white/85">
            {dossier.occasion_context ||
              "Uma narrativa sensorial desenhada para desacelerar o ritmo, cozinhar juntos e brindar no aconchego de casa."}
          </p>

          <div className="mt-1 flex flex-wrap items-center justify-between gap-2 rounded-[0.75rem] bg-white/10 px-4 py-3 backdrop-blur-sm">
            <span className="font-sans text-[12px] font-semibold text-white">
              Menu em 3 Tempos • {payload.servings} Porções
            </span>
            <Link
              href={`/dossie/${dossier.id}`}
              className="font-sans text-[12px] font-semibold text-[#FFDEAD] hover:underline"
            >
              Link direto do dossiê →
            </Link>
          </div>
        </div>
      </section>

      <section aria-labelledby="menu-courses-heading" className="flex flex-col gap-4">
        <div className="flex items-end justify-between gap-2">
          <div>
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
              Experiência Gastronômica
            </span>
            <h2
              id="menu-courses-heading"
              className="font-serif text-[22px] font-medium text-primary"
            >
              Cardápio em 3 Tempos
            </h2>
          </div>
          <span className="rounded-md bg-wine-soft-tint px-2.5 py-1 font-sans text-[11px] font-semibold text-primary-container">
            Toque para preparo
          </span>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {courses.map(({ key, label, course }) => (
            <button
              key={key}
              type="button"
              onClick={() => setActiveCourse({ label, course })}
              className="group flex h-full w-full flex-col justify-between gap-3 rounded-[1rem] border border-border-delicate bg-surface-card p-5 text-left shadow-level-1 transition-all hover:border-primary-container/40 hover:bg-surface-cream-hover/40 active:scale-[0.99] cursor-pointer"
            >
              <div className="flex flex-col gap-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                    {label}
                  </span>
                  <span className="rounded-full bg-wine-soft-tint px-2.5 py-0.5 font-sans text-[11px] font-semibold text-primary-container">
                    {course.time}
                  </span>
                </div>

                <h3 className="font-serif text-[19px] font-semibold leading-6 text-primary group-hover:text-primary-container">
                  {course.title}
                </h3>

                <p className="font-sans text-[13px] leading-5 text-on-surface-variant">
                  {course.summary}
                </p>
              </div>

              <span className="font-sans text-[13px] font-semibold text-primary-container group-hover:underline">
                Ver modo de preparo ({course.steps.length} etapas) →
              </span>
            </button>
          ))}
        </div>
      </section>

      <section aria-labelledby="beverage-pairing-heading">
        <Card className="flex flex-col gap-5 rounded-[1rem]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                Curadoria da Adega &amp; Guia Sensorial
              </span>
              <h2
                id="beverage-pairing-heading"
                className="font-serif text-[22px] font-medium text-primary"
              >
                Harmonização &amp; Notas de Prova
              </h2>
            </div>

            <Link
              href={`/bebidas/${pairing.beverage_slug}`}
              className="font-sans text-[13px] font-semibold text-primary-container hover:underline"
            >
              Abrir ficha completa →
            </Link>
          </div>

          <div className="flex flex-col gap-3 rounded-[0.75rem] bg-gold-light-tint p-4">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div>
                <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                  {BEVERAGE_CATEGORY_LABELS[pairing.category] ??
                    "Rótulo Recomendado"}
                </span>
                <h3 className="font-serif text-[20px] font-semibold text-primary-container">
                  {pairing.label}
                </h3>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {pairing.origin ? (
                  <span className="rounded bg-surface-card px-2 py-0.5 font-sans text-[11px] font-semibold text-on-surface">
                    {pairing.origin}
                  </span>
                ) : null}
                {pairing.vintage_or_age ? (
                  <span className="rounded bg-surface-card px-2 py-0.5 font-sans text-[11px] font-semibold text-on-surface">
                    {pairing.vintage_or_age}
                  </span>
                ) : null}
                {pairing.ideal_temp ? (
                  <span className="rounded bg-surface-card px-2 py-0.5 font-sans text-[11px] font-semibold text-secondary">
                    {pairing.ideal_temp}
                  </span>
                ) : null}
              </div>
            </div>

            <p className="font-sans text-[14px] italic leading-6 text-on-surface-variant">
              &ldquo;{pairing.tasting_note}&rdquo;
            </p>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-[0.5rem] border border-border-delicate bg-canvas-cream p-3.5">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                Visual &amp; Olfato
              </span>
              <p className="mt-1 font-sans text-[13px] leading-5 text-on-surface">
                {pairing.sensory_profile.visual}{" "}
                <strong className="font-semibold">Aromas:</strong>{" "}
                {pairing.sensory_profile.aroma}
              </p>
            </div>

            <div className="rounded-[0.5rem] border border-border-delicate bg-canvas-cream p-3.5">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                Paladar &amp; Finalização
              </span>
              <p className="mt-1 font-sans text-[13px] leading-5 text-on-surface">
                {pairing.sensory_profile.palate}{" "}
                <strong className="font-semibold">Final:</strong>{" "}
                {pairing.sensory_profile.finish}
              </p>
            </div>
          </div>

          <div className="rounded-[0.5rem] border border-border-delicate bg-wine-soft-tint/50 p-3.5">
            <p className="font-sans text-[13px] leading-5 text-on-surface">
              <strong className="font-semibold text-primary-container">
                Copo ideal ({pairing.glassware}):
              </strong>{" "}
              {pairing.tasting_ritual}
            </p>
          </div>

          <a
            href={pairing.purchase_url}
            target="_blank"
            rel="noopener noreferrer"
            className="flex min-h-[52px] w-full items-center justify-between gap-4 rounded-[0.5rem] bg-primary-container px-5 py-3 text-white shadow-level-1 transition-all hover:bg-primary active:scale-[0.99]"
          >
            <div className="flex flex-col text-left">
              <span className="font-sans text-[15px] font-semibold leading-5">
                Pedir na {pairing.partner_store_name}
              </span>
              <span className="font-sans text-[12px] text-white/80">
                Loja parceira no DF com entrega expressa para o seu jantar
              </span>
            </div>
            <span aria-hidden="true" className="text-[18px]">
              →
            </span>
          </a>
        </Card>
      </section>

      <section aria-labelledby="atmosphere-heading">
        <Card className="flex flex-col gap-4 rounded-[1rem]">
          <div>
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
              Cenário Íntimo
            </span>
            <h2
              id="atmosphere-heading"
              className="font-serif text-[22px] font-medium text-primary"
            >
              Atmosfera &amp; Trilha Sonora
            </h2>
          </div>

          <div className="flex flex-col gap-3 rounded-[0.75rem] border border-border-delicate bg-canvas-cream p-4">
            <div>
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                Playlist Curada
              </span>
              <h3 className="font-serif text-[18px] font-semibold text-primary">
                {atmosphere.playlist_title}
              </h3>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <a
                href={spotifyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[0.5rem] border border-border-delicate bg-surface-card px-4 py-2 font-sans text-[13px] font-semibold text-on-surface transition-colors hover:bg-surface-cream-hover"
              >
                Abrir no Spotify →
              </a>
              <a
                href={appleMusicUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[44px] items-center justify-center rounded-[0.5rem] border border-border-delicate bg-surface-card px-4 py-2 font-sans text-[13px] font-semibold text-on-surface transition-colors hover:bg-surface-cream-hover"
              >
                Abrir no Apple Music →
              </a>
            </div>
          </div>

          <p className="font-sans text-[14px] leading-6 text-on-surface-variant">
            <strong className="font-semibold text-primary">
              Dica de iluminação:
            </strong>{" "}
            {atmosphere.lighting_tip}
          </p>
        </Card>
      </section>

      <section aria-label="Lista de compras">
        <ShoppingChecklist
          key={dossier.id}
          dossierId={dossier.id}
          dossierTitle={payload.dossier_title}
          aisles={payload.shopping_list}
        />
      </section>

      {activeCourse ? (
        <CourseRecipeModal
          courseLabel={activeCourse.label}
          course={activeCourse.course}
          onClose={() => setActiveCourse(null)}
        />
      ) : null}
    </div>
  );
}
