"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { listBeverages } from "@/lib/api/beverages";
import { ApiError } from "@/lib/api/client";
import type {
  Beverage,
  BeverageCategory,
  BeverageKind,
} from "@/lib/api/types";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";

interface CategoryFilterOption {
  value: "all" | BeverageCategory;
  label: string;
}

const ORIGINAL_CATEGORY_OPTIONS: CategoryFilterOption[] = [
  { value: "all", label: "Todas" },
  { value: "whisky", label: "Whiskies" },
  { value: "wine", label: "Vinhos" },
  { value: "sparkling", label: "Espumantes" },
  { value: "spirit", label: "Destilados" },
  { value: "non_alcoholic", label: "Zero Álcool" },
];

export const BEVERAGE_CATEGORY_LABELS: Record<BeverageCategory, string> = {
  wine: "Vinho",
  whisky: "Whisky",
  sparkling: "Espumante",
  cocktail: "Drink",
  spirit: "Destilado",
  non_alcoholic: "Zero Álcool",
};

/**
 * Interactive Beverage & Cocktail Guide separating original labels from curated drinks.
 */
export function BeverageGuideClient() {
  const [selectedKind, setSelectedKind] = useState<BeverageKind>("original");
  const [selectedCategory, setSelectedCategory] = useState<
    "all" | BeverageCategory
  >("all");
  const [searchInput, setSearchInput] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [beverages, setBeverages] = useState<Beverage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchInput.trim());
    }, 250);

    return () => {
      window.clearTimeout(timer);
    };
  }, [searchInput]);

  useEffect(() => {
    let isActive = true;

    const loadCatalog = async () => {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const items = await listBeverages({
          kind: selectedKind,
          category:
            selectedKind === "original" && selectedCategory !== "all"
              ? selectedCategory
              : undefined,
          q: debouncedQuery || undefined,
        });

        if (!isActive) {
          return;
        }

        setBeverages(items);
      } catch (error) {
        if (!isActive) {
          return;
        }

        if (error instanceof ApiError) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage(
            "Não foi possível carregar o Guia de Bebidas no momento.",
          );
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void loadCatalog();

    return () => {
      isActive = false;
    };
  }, [selectedKind, selectedCategory, debouncedQuery, reloadToken]);

  const handleSelectKind = useCallback((kind: BeverageKind) => {
    setSelectedKind(kind);
    setSelectedCategory("all");
  }, []);

  const handleResetFilters = useCallback(() => {
    setSelectedCategory("all");
    setSearchInput("");
    setDebouncedQuery("");
  }, []);

  const isDrinkSection = selectedKind === "drink";

  return (
    <div className="flex min-w-0 flex-col gap-7">
      <header className="flex flex-col gap-2.5">
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-gold-light-tint px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-tertiary-accent"
          />
          Curadoria Sensorial Gustus
        </span>

        <h1 className="font-serif text-[28px] font-medium leading-9 text-primary md:text-[36px] md:leading-[44px]">
          Guia de Bebidas &amp; Coquetelaria
        </h1>

        <p className="max-w-2xl font-sans text-[15px] leading-6 text-on-surface-variant">
          Explore separadamente rótulos originais — com aromas, notas sensoriais
          e história — e drinks clássicos ou autorais com ingredientes,
          estabelecimentos parceiros e bebidas recomendadas para o preparo.
        </p>
      </header>

      <section
        aria-label="Tipo de catálogo de bebidas"
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
      >
        <button
          type="button"
          onClick={() => handleSelectKind("original")}
          aria-pressed={!isDrinkSection}
          className={`flex flex-col items-start gap-1 rounded-[1rem] border p-4 text-left transition-all cursor-pointer ${
            !isDrinkSection
              ? "border-primary-container bg-primary-container text-white shadow-level-2"
              : "border-border-delicate bg-surface-card text-primary hover:border-primary-container/40 hover:bg-surface-cream-hover/50"
          }`}
        >
          <span
            className={`font-sans text-[11px] font-semibold uppercase tracking-[0.06em] ${
              !isDrinkSection ? "text-tertiary-accent" : "text-secondary"
            }`}
          >
            Adega &amp; Destilados
          </span>
          <span className="font-serif text-[20px] font-semibold leading-7">
            Bebidas Originais
          </span>
          <span
            className={`font-sans text-[13px] leading-5 ${
              !isDrinkSection ? "text-white/80" : "text-on-surface-variant"
            }`}
          >
            Whiskies, vinhos, espumantes, destilados e zero álcool com história,
            aromas e notas.
          </span>
        </button>

        <button
          type="button"
          onClick={() => handleSelectKind("drink")}
          aria-pressed={isDrinkSection}
          className={`flex flex-col items-start gap-1 rounded-[1rem] border p-4 text-left transition-all cursor-pointer ${
            isDrinkSection
              ? "border-primary-container bg-primary-container text-white shadow-level-2"
              : "border-border-delicate bg-surface-card text-primary hover:border-primary-container/40 hover:bg-surface-cream-hover/50"
          }`}
        >
          <span
            className={`font-sans text-[11px] font-semibold uppercase tracking-[0.06em] ${
              isDrinkSection ? "text-tertiary-accent" : "text-secondary"
            }`}
          >
            Coquetelaria &amp; Bares DF
          </span>
          <span className="font-serif text-[20px] font-semibold leading-7">
            Drinks &amp; Coquetéis
          </span>
          <span
            className={`font-sans text-[13px] leading-5 ${
              isDrinkSection ? "text-white/80" : "text-on-surface-variant"
            }`}
          >
            Receitas com ingredientes, bebidas mais indicadas e estabelecimentos
            que servem em Brasília.
          </span>
        </button>
      </section>

      <section
        aria-label="Filtros do catálogo de bebidas"
        className="flex flex-col gap-4"
      >
        <div className="relative">
          <label htmlFor="beverage-search" className="sr-only">
            {isDrinkSection
              ? "Buscar drink por nome, estilo ou história"
              : "Buscar por rótulo, uva, whisky, origem ou notas"}
          </label>
          <input
            id="beverage-search"
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder={
              isDrinkSection
                ? "Buscar por Whisky Sour, Old Fashioned, Negroni, Boulevardier..."
                : "Buscar por Old Parr, Buchanan's, Jack Daniel's, Pinot Noir, origem..."
            }
            className="w-full rounded-[0.5rem] border border-border-delicate bg-surface-card px-4 py-3 pr-20 font-sans text-[15px] leading-6 text-on-surface-charcoal placeholder:text-outline focus:border-primary-container focus:outline-none focus:ring-3 focus:ring-primary-container/10"
          />
          {searchInput.length > 0 ? (
            <button
              type="button"
              onClick={() => setSearchInput("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full px-2.5 py-1 font-sans text-[12px] font-semibold text-secondary hover:bg-wine-soft-tint cursor-pointer"
            >
              Limpar
            </button>
          ) : null}
        </div>

        {!isDrinkSection ? (
          <div className="flex flex-wrap gap-2">
            {ORIGINAL_CATEGORY_OPTIONS.map((option) => (
              <Chip
                key={option.value}
                active={selectedCategory === option.value}
                showAccentDot
                onClick={() => setSelectedCategory(option.value)}
              >
                {option.label}
              </Chip>
            ))}
          </div>
        ) : null}
      </section>

      {errorMessage ? (
        <Card className="border-error/30 bg-wine-soft-tint/40">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-sans text-[14px] leading-5 text-error">
              {errorMessage}
            </p>
            <Button
              variant="secondary"
              onClick={() => setReloadToken((value) => value + 1)}
            >
              Tentar novamente
            </Button>
          </div>
        </Card>
      ) : null}

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3, 4, 5, 6].map((item) => (
            <Card key={item} className="flex flex-col gap-3 animate-pulse">
              <div className="h-36 w-full rounded bg-surface-cream-hover" />
              <div className="h-4 w-24 rounded bg-surface-cream-hover" />
              <div className="h-6 w-3/4 rounded bg-surface-cream-hover" />
              <div className="h-4 w-1/2 rounded bg-surface-cream-hover" />
              <div className="h-12 w-full rounded bg-surface-cream-hover" />
            </Card>
          ))}
        </div>
      ) : null}

      {!isLoading && !errorMessage && beverages.length === 0 ? (
        <Card className="flex flex-col items-start gap-3">
          <h2 className="font-serif text-[20px] font-semibold text-primary">
            {isDrinkSection
              ? "Nenhum drink encontrado para esta busca"
              : "Nenhum rótulo encontrado para esta seleção"}
          </h2>
          <p className="font-sans text-[14px] leading-6 text-on-surface-variant">
            {isDrinkSection
              ? "Limpe o termo pesquisado para explorar toda a carta de drinks e coquetéis."
              : "Experimente outra categoria ou limpe o termo de busca para explorar todas as bebidas originais."}
          </p>
          <Button variant="secondary" onClick={handleResetFilters}>
            {isDrinkSection
              ? "Ver todos os drinks"
              : "Ver todas as bebidas originais"}
          </Button>
        </Card>
      ) : null}

      {!isLoading && !errorMessage && beverages.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {beverages.map((beverage) => {
            const isDrink = beverage.kind === "drink";
            const offeringCount = beverage.offering_places.length;
            const firstPlaces = beverage.offering_places
              .slice(0, 2)
              .map((place) => place.name);
            const recommendedBases = beverage.recommended_base_beverages;

            return (
              <Link
                key={beverage.id}
                href={`/bebidas/${beverage.slug}`}
                className="group block rounded-[1rem] focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-primary-container/20"
              >
                <Card className="flex h-full flex-col justify-between gap-4 overflow-hidden rounded-[1rem] p-0 transition-all duration-150 group-hover:border-primary-container/40 group-hover:bg-surface-cream-hover/40">
                  <div className="flex flex-col">
                    {beverage.image_url ?? beverage.partner_place?.image_url ? (
                      <div className="relative h-44 w-full overflow-hidden border-b border-border-delicate bg-surface-cream-hover">
                        <img
                          src={
                            beverage.image_url ??
                            beverage.partner_place?.image_url ??
                            ""
                          }
                          alt={beverage.name}
                          loading="lazy"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                        />
                        {beverage.bottle_image_url ? (
                          <div className="absolute bottom-3 right-3 h-24 w-14 overflow-hidden rounded-[0.5rem] border border-white/70 bg-white/90 shadow-level-2">
                            <img
                              src={beverage.bottle_image_url}
                              alt={`Garrafa de ${beverage.name}`}
                              loading="lazy"
                              className="h-full w-full object-cover"
                            />
                          </div>
                        ) : null}
                      </div>
                    ) : null}

                    <div className="flex flex-col gap-3 p-5 pb-0">
                      <div className="flex items-center justify-between gap-2">
                        <span className="inline-flex items-center rounded-full bg-wine-soft-tint px-2.5 py-0.5 font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-primary-container">
                          {BEVERAGE_CATEGORY_LABELS[beverage.category]}
                        </span>
                        {beverage.vintage_or_age ? (
                          <span className="font-sans text-[12px] font-semibold text-secondary">
                            {beverage.vintage_or_age}
                          </span>
                        ) : null}
                      </div>

                      <div className="flex flex-col gap-1">
                        <h2 className="font-serif text-[20px] font-semibold leading-7 text-primary transition-colors group-hover:text-primary-container">
                          {beverage.name}
                        </h2>
                        <p className="font-sans text-[13px] font-medium text-on-surface-variant">
                          {[beverage.style_or_grape, beverage.origin]
                            .filter(Boolean)
                            .join(" • ")}
                        </p>
                      </div>

                      {isDrink ? (
                        <div className="flex flex-col gap-2.5">
                          {beverage.ingredients.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {beverage.ingredients.slice(0, 3).map((ing) => (
                                <span
                                  key={ing.name}
                                  className="rounded-full border border-border-delicate bg-canvas-cream px-2.5 py-0.5 font-sans text-[11px] font-medium text-on-surface-variant"
                                >
                                  {ing.name}
                                </span>
                              ))}
                              {beverage.ingredients.length > 3 ? (
                                <span className="rounded-full bg-gold-light-tint px-2.5 py-0.5 font-sans text-[11px] font-semibold text-secondary">
                                  +{beverage.ingredients.length - 3} ingredientes
                                </span>
                              ) : null}
                            </div>
                          ) : null}

                          {recommendedBases.length > 0 ? (
                            <p className="line-clamp-2 font-sans text-[12px] leading-5 text-on-surface-variant">
                              <span className="font-semibold text-primary">
                                Indicado com:
                              </span>{" "}
                              {recommendedBases
                                .slice(0, 3)
                                .map((base) => base.name)
                                .join(", ")}
                              {recommendedBases.length > 3
                                ? ` +${recommendedBases.length - 3}`
                                : ""}
                            </p>
                          ) : null}

                          {offeringCount > 0 ? (
                            <p className="line-clamp-1 font-sans text-[12px] leading-5 text-secondary">
                              <span className="font-semibold">
                                {offeringCount === 1
                                  ? "1 estabelecimento em Brasília:"
                                  : `${offeringCount} estabelecimentos em Brasília:`}
                              </span>{" "}
                              {firstPlaces.join(", ")}
                              {offeringCount > 2 ? ` +${offeringCount - 2}` : ""}
                            </p>
                          ) : null}
                        </div>
                      ) : (
                        <>
                          <div className="flex flex-wrap gap-2">
                            {beverage.ideal_temp ? (
                              <span className="rounded-full bg-gold-light-tint px-2.5 py-1 font-sans text-[11px] font-semibold text-secondary">
                                {beverage.ideal_temp}
                              </span>
                            ) : null}
                            {beverage.glassware ? (
                              <span className="rounded-full border border-border-delicate bg-canvas-cream px-2.5 py-1 font-sans text-[11px] font-semibold text-on-surface-variant">
                                {beverage.glassware}
                              </span>
                            ) : null}
                          </div>

                          <p className="line-clamp-2 font-sans text-[13px] leading-5 text-on-surface-variant">
                            <span className="font-semibold text-on-surface">
                              Aromas:
                            </span>{" "}
                            {beverage.sensory_profile.aroma}
                          </p>

                          {beverage.used_in_drinks.length > 0 ? (
                            <p className="line-clamp-1 font-sans text-[12px] text-secondary">
                              <span className="font-semibold">
                                Ideal para drinks:
                              </span>{" "}
                              {beverage.used_in_drinks
                                .map((drink) => drink.name)
                                .join(", ")}
                            </p>
                          ) : null}
                        </>
                      )}
                    </div>
                  </div>

                  <div className="mx-5 mb-5 flex items-center justify-between gap-2 border-t border-border-delicate pt-3">
                    <div className="flex min-w-0 items-center gap-2">
                      {beverage.partner_place?.image_url ? (
                        <img
                          src={beverage.partner_place.image_url}
                          alt={beverage.partner_place.name}
                          loading="lazy"
                          className="h-6 w-6 shrink-0 rounded-full border border-border-delicate object-cover"
                        />
                      ) : null}
                      <span className="truncate font-sans text-[12px] text-outline">
                        {isDrink && offeringCount > 0
                          ? `${offeringCount} locais no DF`
                          : (beverage.partner_place?.name ??
                            "Curadoria Gustus DF")}
                      </span>
                    </div>
                    <span className="shrink-0 font-sans text-[13px] font-semibold text-primary-container group-hover:underline">
                      {isDrink ? "Receita & locais →" : "Ficha & história →"}
                    </span>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}
