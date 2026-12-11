"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { getBeverageBySlug } from "@/lib/api/beverages";
import { ApiError } from "@/lib/api/client";
import type { Beverage } from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { BEVERAGE_CATEGORY_LABELS } from "./BeverageGuideClient";

export interface BeverageDetailClientProps {
  slug: string;
}

/**
 * Renders the detailed view for original beverages (aromas, tasting notes, history, related drinks)
 * and curated drinks (ingredients, recommended base beverages, and Brasília offering establishments).
 */
export function BeverageDetailClient({ slug }: BeverageDetailClientProps) {
  const [beverage, setBeverage] = useState<Beverage | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    const loadBeverage = async () => {
      setIsLoading(true);
      setNotFound(false);
      setErrorMessage(null);

      try {
        const data = await getBeverageBySlug(slug);
        if (!isActive) {
          return;
        }

        setBeverage(data);
      } catch (error) {
        if (!isActive) {
          return;
        }

        if (error instanceof ApiError && error.status === 404) {
          setNotFound(true);
        } else if (error instanceof ApiError) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage(
            "Não foi possível carregar a ficha sensorial desta bebida.",
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void loadBeverage();

    return () => {
      isActive = false;
    };
  }, [slug]);

  if (isLoading) {
    return (
      <div className="flex flex-col gap-5 animate-pulse">
        <div className="h-5 w-40 rounded bg-surface-cream-hover" />
        <div className="h-56 w-full rounded-[1rem] bg-surface-cream-hover" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="h-32 rounded-[1rem] bg-surface-cream-hover" />
          <div className="h-32 rounded-[1rem] bg-surface-cream-hover" />
        </div>
      </div>
    );
  }

  if (notFound) {
    return (
      <Card className="flex flex-col items-start gap-4 rounded-[1rem]">
        <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
          Adega Gustus
        </span>
        <h1 className="font-serif text-[26px] font-medium text-primary">
          Bebida não encontrada
        </h1>
        <p className="font-sans text-[14px] leading-6 text-on-surface-variant">
          Este item não está mais disponível no guia sensorial ou o endereço foi
          alterado.
        </p>
        <Link href="/bebidas">
          <Button variant="primary">Voltar para o Guia de Bebidas</Button>
        </Link>
      </Card>
    );
  }

  if (errorMessage || !beverage) {
    return (
      <Card className="flex flex-col items-start gap-4 rounded-[1rem] border-error/30 bg-wine-soft-tint/40">
        <p className="font-sans text-[14px] leading-6 text-error">
          {errorMessage ?? "Não foi possível exibir esta ficha sensorial."}
        </p>
        <Link href="/bebidas">
          <Button variant="secondary">Voltar ao catálogo</Button>
        </Link>
      </Card>
    );
  }

  const isDrink = beverage.kind === "drink";
  const intensity = Math.max(
    1,
    Math.min(5, beverage.sensory_profile.intensity || 3),
  );

  const sensorySteps = [
    {
      label: "1. Visual",
      subtitle: "Cor, brilho e aspecto na taça",
      text: beverage.sensory_profile.visual,
    },
    {
      label: "2. Aromas & Olfato",
      subtitle: "Notas aromáticas principais e secundárias",
      text: beverage.sensory_profile.aroma,
    },
    {
      label: "3. Paladar & Notas",
      subtitle: "Textura, corpo, acidez e equilíbrio",
      text: beverage.sensory_profile.palate,
    },
    {
      label: "4. Finalização (Retrogosto)",
      subtitle: "Persistência e evolução após o gole",
      text: beverage.sensory_profile.finish,
    },
  ];

  return (
    <div className="flex min-w-0 flex-col gap-7">
      <div>
        <Link
          href="/bebidas"
          className="inline-flex items-center gap-2 font-sans text-[13px] font-semibold text-primary-container hover:underline"
        >
          <span aria-hidden="true">←</span>
          <span>Voltar para o Guia de Bebidas</span>
        </Link>
      </div>

      <section className="overflow-hidden rounded-[1rem] bg-primary-container text-white shadow-level-2">
        {beverage.image_url || beverage.bottle_image_url ? (
          <div className="relative border-b border-white/10">
            {beverage.image_url ? (
              <div className="h-56 w-full overflow-hidden md:h-72">
                <img
                  src={beverage.image_url}
                  alt={beverage.name}
                  className="h-full w-full object-cover"
                />
              </div>
            ) : null}
            {beverage.bottle_image_url ? (
              <div
                className={
                  beverage.image_url
                    ? "absolute bottom-4 right-4 h-36 w-20 overflow-hidden rounded-[0.65rem] border border-white/70 bg-white/95 shadow-level-2 md:h-44 md:w-24"
                    : "flex h-56 w-full items-center justify-center bg-black/20 p-4 md:h-72"
                }
              >
                <img
                  src={beverage.bottle_image_url}
                  alt={`Garrafa de ${beverage.name}`}
                  className={
                    beverage.image_url
                      ? "h-full w-full object-cover"
                      : "h-full w-auto rounded-[0.5rem] object-contain"
                  }
                />
              </div>
            ) : null}
          </div>
        ) : null}

        <div className="flex flex-col gap-4 p-6 md:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/15 px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-white">
              {isDrink ? "Drink & Coquetel" : BEVERAGE_CATEGORY_LABELS[beverage.category]}
            </span>
            {beverage.vintage_or_age ? (
              <span className="rounded-full bg-tertiary-accent/20 px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-[#FFDEAD]">
                {beverage.vintage_or_age}
              </span>
            ) : null}
            {beverage.abv !== null ? (
              <span className="rounded-full bg-white/10 px-3 py-1 font-sans text-[11px] font-semibold text-white/90">
                {beverage.abv}% ABV
              </span>
            ) : null}
          </div>

          <div className="flex flex-col gap-1.5">
            <h1 className="font-serif text-[28px] font-semibold leading-9 text-white md:text-[38px] md:leading-[46px]">
              {beverage.name}
            </h1>
            <p className="font-sans text-[15px] leading-6 text-white/85">
              {[beverage.style_or_grape, beverage.origin]
                .filter(Boolean)
                .join(" • ")}
            </p>
          </div>

          <div className="mt-2 grid grid-cols-1 gap-3 rounded-[0.75rem] bg-white/10 p-4 backdrop-blur-sm sm:grid-cols-3">
            <div className="flex flex-col gap-0.5">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-white/70">
                Temperatura Ideal
              </span>
              <span className="font-sans text-[15px] font-semibold text-white">
                {beverage.ideal_temp ?? "Temperatura ambiente fresca"}
              </span>
            </div>

            <div className="flex flex-col gap-0.5">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-white/70">
                Copo / Taça Ideal
              </span>
              <span className="font-sans text-[15px] font-semibold text-white">
                {beverage.glassware ?? "Taça de cristal"}
              </span>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-white/70">
                Intensidade ({intensity}/5)
              </span>
              <div
                aria-label={`Intensidade ${intensity} de 5`}
                className="flex items-center gap-1.5"
              >
                {[1, 2, 3, 4, 5].map((level) => (
                  <span
                    key={level}
                    className={`h-2 flex-1 rounded-full ${
                      level <= intensity ? "bg-tertiary-accent" : "bg-white/20"
                    }`}
                  />
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {isDrink && beverage.ingredients.length > 0 ? (
        <section aria-labelledby="ingredients-heading" className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
              Composição do Drink
            </span>
            <h2
              id="ingredients-heading"
              className="font-serif text-[24px] font-medium text-primary"
            >
              Ingredientes Utilizados
            </h2>
          </div>

          <Card className="divide-y divide-border-delicate rounded-[1rem] p-0">
            {beverage.ingredients.map((ingredient) => (
              <div
                key={ingredient.name}
                className="flex flex-col gap-1 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between sm:gap-4"
              >
                <div className="flex flex-col gap-0.5">
                  <span className="font-sans text-[15px] font-semibold text-primary">
                    {ingredient.name}
                  </span>
                  {ingredient.notes ? (
                    <span className="font-sans text-[13px] text-on-surface-variant">
                      {ingredient.notes}
                    </span>
                  ) : null}
                </div>
                <span className="w-fit shrink-0 rounded-full bg-gold-light-tint px-3 py-1 font-sans text-[12px] font-semibold text-secondary">
                  {ingredient.amount}
                </span>
              </div>
            ))}
          </Card>
        </section>
      ) : null}

      {isDrink && beverage.recommended_base_beverages.length > 0 ? (
        <section
          aria-labelledby="recommended-bases-heading"
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
              Escolha do Sommelier &amp; Bartender
            </span>
            <h2
              id="recommended-bases-heading"
              className="font-serif text-[24px] font-medium text-primary"
            >
              Bebidas Mais Indicadas para Preparar
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {beverage.recommended_base_beverages.map((base) => (
              <Link
                key={base.id}
                href={`/bebidas/${base.slug}`}
                className="group block rounded-[1rem] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary-container/20"
              >
                <Card className="flex h-full items-start gap-4 rounded-[1rem] transition-all duration-150 group-hover:border-primary-container/40 group-hover:bg-surface-cream-hover/40">
                  {base.image_url ? (
                    <img
                      src={base.image_url}
                      alt={base.name}
                      loading="lazy"
                      className="h-20 w-20 shrink-0 rounded-[0.75rem] border border-border-delicate object-cover"
                    />
                  ) : null}
                  <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-full bg-wine-soft-tint px-2 py-0.5 font-sans text-[10px] font-semibold uppercase tracking-[0.05em] text-primary-container">
                        {BEVERAGE_CATEGORY_LABELS[base.category]}
                      </span>
                      {base.vintage_or_age ? (
                        <span className="font-sans text-[11px] font-semibold text-secondary">
                          {base.vintage_or_age}
                        </span>
                      ) : null}
                    </div>
                    <h3 className="font-serif text-[18px] font-semibold leading-6 text-primary group-hover:text-primary-container">
                      {base.name}
                    </h3>
                    {base.note ? (
                      <p className="font-sans text-[13px] leading-5 text-on-surface-variant">
                        {base.note}
                      </p>
                    ) : null}
                    <span className="mt-1 font-sans text-[12px] font-semibold text-primary-container group-hover:underline">
                      Ver notas, aromas e história →
                    </span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {beverage.offering_places.length > 0 ? (
        <section
          aria-labelledby="offering-places-heading"
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
              Roteiro Brasília DF
            </span>
            <h2
              id="offering-places-heading"
              className="font-serif text-[24px] font-medium text-primary"
            >
              {isDrink
                ? "Estabelecimentos que Oferecem este Drink"
                : "Onde Encontrar & Degustar em Brasília"}
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {beverage.offering_places.map((place) => (
              <Card
                key={place.id}
                className="flex items-start gap-3.5 rounded-[1rem]"
              >
                {place.image_url ? (
                  <img
                    src={place.image_url}
                    alt={place.name}
                    loading="lazy"
                    className="h-16 w-16 shrink-0 rounded-[0.65rem] border border-border-delicate object-cover"
                  />
                ) : (
                  <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-[0.65rem] border border-border-delicate bg-wine-soft-tint font-serif text-[20px] font-semibold text-primary-container">
                    {place.name.slice(0, 1)}
                  </div>
                )}

                <div className="flex min-w-0 flex-1 flex-col gap-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-serif text-[18px] font-semibold leading-6 text-primary">
                      {place.name}
                    </h3>
                    {place.region ? (
                      <span className="rounded-full bg-gold-light-tint px-2.5 py-0.5 font-sans text-[11px] font-semibold text-secondary">
                        {place.region.name}
                      </span>
                    ) : null}
                  </div>
                  {place.cuisine_type ? (
                    <p className="font-sans text-[12px] font-medium text-secondary">
                      {place.cuisine_type}
                    </p>
                  ) : null}
                  {place.address ? (
                    <p className="font-sans text-[13px] leading-5 text-on-surface-variant">
                      {place.address}
                    </p>
                  ) : null}
                </div>
              </Card>
            ))}
          </div>
        </section>
      ) : null}

      {beverage.history ? (
        <section aria-labelledby="history-heading">
          <Card className="flex flex-col gap-2.5 rounded-[1rem]">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
              Origem &amp; Legado
            </span>
            <h2
              id="history-heading"
              className="font-serif text-[22px] font-medium text-primary"
            >
              {isDrink ? "História do Drink" : "História da Bebida"}
            </h2>
            <p className="font-sans text-[15px] leading-7 text-on-surface">
              {beverage.history}
            </p>
          </Card>
        </section>
      ) : null}

      <section
        aria-labelledby="sensory-guide-heading"
        className="flex flex-col gap-4"
      >
        <div className="flex flex-col gap-1">
          <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
            Apreciação em 4 Etapas
          </span>
          <h2
            id="sensory-guide-heading"
            className="font-serif text-[24px] font-medium text-primary"
          >
            Aromas &amp; Notas Sensoriais
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {sensorySteps.map((step) => (
            <Card key={step.label} className="flex flex-col gap-2 rounded-[1rem]">
              <span className="font-sans text-[12px] font-semibold uppercase tracking-[0.04em] text-secondary">
                {step.label}
              </span>
              <p className="font-sans text-[12px] text-outline">
                {step.subtitle}
              </p>
              <p className="font-sans text-[15px] leading-6 text-on-surface">
                {step.text}
              </p>
            </Card>
          ))}
        </div>
      </section>

      {beverage.tasting_ritual ? (
        <section aria-labelledby="ritual-heading">
          <Card className="flex flex-col gap-2.5 rounded-[1rem] bg-gold-light-tint/70">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
              {isDrink ? "Preparo & Serviço" : "Serviço & Apreciação"}
            </span>
            <h2
              id="ritual-heading"
              className="font-serif text-[22px] font-medium text-primary"
            >
              {isDrink ? "Ritual de Preparo" : "Ritual de Degustação"}
            </h2>
            <p className="font-sans text-[15px] leading-7 text-on-surface">
              {beverage.tasting_ritual}
            </p>
          </Card>
        </section>
      ) : null}

      {!isDrink && beverage.used_in_drinks.length > 0 ? (
        <section
          aria-labelledby="used-in-drinks-heading"
          className="flex flex-col gap-4"
        >
          <div className="flex flex-col gap-1">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
              Coquetelaria Recomendada
            </span>
            <h2
              id="used-in-drinks-heading"
              className="font-serif text-[24px] font-medium text-primary"
            >
              Drinks Ideais com esta Bebida
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {beverage.used_in_drinks.map((drink) => (
              <Link
                key={drink.id}
                href={`/bebidas/${drink.slug}`}
                className="group block rounded-[1rem] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary-container/20"
              >
                <Card className="flex h-full items-start gap-4 rounded-[1rem] transition-all duration-150 group-hover:border-primary-container/40 group-hover:bg-surface-cream-hover/40">
                  {drink.image_url ? (
                    <img
                      src={drink.image_url}
                      alt={drink.name}
                      loading="lazy"
                      className="h-16 w-16 shrink-0 rounded-[0.65rem] border border-border-delicate object-cover"
                    />
                  ) : null}
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <h3 className="font-serif text-[18px] font-semibold leading-6 text-primary group-hover:text-primary-container">
                      {drink.name}
                    </h3>
                    {drink.note ? (
                      <p className="font-sans text-[13px] leading-5 text-on-surface-variant">
                        {drink.note}
                      </p>
                    ) : null}
                    <span className="mt-1 font-sans text-[12px] font-semibold text-primary-container group-hover:underline">
                      Ver ingredientes &amp; estabelecimentos →
                    </span>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <Card className="flex flex-col gap-3 rounded-[1rem]">
          <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
            À Mesa
          </span>
          <h2 className="font-serif text-[20px] font-semibold text-primary">
            Sugestões de Harmonização
          </h2>
          {beverage.pairing_tags.length > 0 ? (
            <div className="flex flex-wrap gap-2">
              {beverage.pairing_tags.map((tag) => (
                <span
                  key={tag}
                  className="rounded-full border border-border-delicate bg-wine-soft-tint px-3 py-1 font-sans text-[12px] font-semibold text-primary-container"
                >
                  {tag.replace(/-/g, " ")}
                </span>
              ))}
            </div>
          ) : (
            <p className="font-sans text-[14px] text-on-surface-variant">
              Versátil para entradas leves e jantares intimistas.
            </p>
          )}
        </Card>

        <Card className="flex flex-col justify-between gap-4 overflow-hidden rounded-[1rem] p-0">
          {beverage.partner_place?.image_url ? (
            <div className="h-40 w-full overflow-hidden border-b border-border-delicate bg-surface-cream-hover">
              <img
                src={beverage.partner_place.image_url}
                alt={beverage.partner_place.name}
                className="h-full w-full object-cover"
              />
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5 px-5 pt-5">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
              Adega Parceira DF
            </span>
            <h2 className="font-serif text-[20px] font-semibold text-primary">
              {beverage.partner_place?.name ?? "Curadoria Gustus DF"}
            </h2>
            {beverage.partner_place?.address ? (
              <p className="font-sans text-[13px] leading-5 text-on-surface-variant">
                {beverage.partner_place.address}
                {beverage.partner_place.region
                  ? ` • ${beverage.partner_place.region.name}`
                  : ""}
              </p>
            ) : null}
          </div>

          <div className="px-5 pb-5">
            {beverage.purchase_url ? (
              <a
                href={beverage.purchase_url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[48px] w-full items-center justify-between rounded-[0.5rem] bg-primary-container px-5 py-3 font-sans text-[15px] font-semibold text-white shadow-level-1 transition-all hover:bg-primary active:scale-[0.98]"
              >
                <span>
                  {isDrink
                    ? "Pedir kit para preparo no DF"
                    : "Pedir com entrega expressa no DF"}
                </span>
                <span aria-hidden="true">→</span>
              </a>
            ) : null}
          </div>
        </Card>
      </div>
    </div>
  );
}
