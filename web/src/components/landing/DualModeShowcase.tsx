"use client";

import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import {
  ArrowRightIcon,
  CheckIcon,
  ClockIcon,
  HomeChefIcon,
  MapPinIcon,
  MusicNoteIcon,
  SparkleIcon,
  StarIcon,
  TicketVoucherIcon,
  UtensilsIcon,
  WineGlassIcon,
} from "./LandingIcons";

type PreviewMode = "out" | "home";

const HOME_SHOPPING_PREVIEW = [
  { id: "beterraba", aisle: "Hortifrúti", label: "2 beterrabas médias + tomilho fresco" },
  { id: "cogumelos", aisle: "Hortifrúti", label: "300g cogumelos Paris e Portobello" },
  { id: "arborio", aisle: "Mercearia Fina", label: "250g arroz arbóreo italiano + parmesão 24m" },
] as const;

/**
 * Interactive Dual-Mode showcase letting visitors inspect real Modo Sair and Modo Casa dossiers.
 */
export function DualModeShowcase() {
  const [activeMode, setActiveMode] = useState<PreviewMode>("out");
  const [checkedItems, setCheckedItems] = useState<Record<string, boolean>>({
    beterraba: true,
    cogumelos: false,
    arborio: false,
  });

  const toggleItem = (itemId: string) => {
    setCheckedItems((previous) => ({
      ...previous,
      [itemId]: !previous[itemId],
    }));
  };

  return (
    <div className="flex flex-col gap-8">
      <div className="flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
        <div className="max-w-2xl flex flex-col gap-2.5">
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-wine-soft-tint px-3.5 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-primary-container">
            <SparkleIcon className="h-3.5 w-3.5 text-tertiary-accent" />
            Dois jeitos de celebrar
          </span>
          <h2 className="font-serif text-[28px] font-medium leading-[36px] text-primary md:text-[36px] md:leading-[44px] tracking-[-0.015em]">
            Um concierge para sair à luz de velas — ou transformar sua própria mesa.
          </h2>
        </div>

        <div
          role="tablist"
          aria-label="Alternar entre Modo Sair e Modo Casa"
          className="inline-flex w-full sm:w-auto items-center rounded-full border border-border-delicate bg-surface-cream-hover p-1.5"
        >
          <button
            type="button"
            role="tab"
            id="tab-modo-sair"
            aria-selected={activeMode === "out"}
            aria-controls="panel-modo-preview"
            onClick={() => setActiveMode("out")}
            className={`flex flex-1 sm:flex-initial min-h-[44px] items-center justify-center gap-2 rounded-full px-5 font-sans text-[13px] font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30 ${
              activeMode === "out"
                ? "bg-surface-card text-primary-container shadow-level-1"
                : "text-on-surface-variant hover:text-primary-container"
            }`}
          >
            <UtensilsIcon className="h-4 w-4" />
            Modo Sair
          </button>
          <button
            type="button"
            role="tab"
            id="tab-modo-casa"
            aria-selected={activeMode === "home"}
            aria-controls="panel-modo-preview"
            onClick={() => setActiveMode("home")}
            className={`flex flex-1 sm:flex-initial min-h-[44px] items-center justify-center gap-2 rounded-full px-5 font-sans text-[13px] font-semibold transition-all duration-200 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30 ${
              activeMode === "home"
                ? "bg-surface-card text-primary-container shadow-level-1"
                : "text-on-surface-variant hover:text-primary-container"
            }`}
          >
            <HomeChefIcon className="h-4 w-4" />
            Modo Casa
          </button>
        </div>
      </div>

      <div
        id="panel-modo-preview"
        role="tabpanel"
        aria-labelledby={activeMode === "out" ? "tab-modo-sair" : "tab-modo-casa"}
        className="overflow-hidden rounded-[1rem] border border-border-delicate bg-surface-card shadow-level-1"
      >
        {activeMode === "out" ? (
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="relative min-h-[300px] lg:col-span-5 lg:min-h-[520px]">
              <Image
                src="/images/places/adega-emporio-cerrado.jpg"
                alt="Salão e adega acolhedora em meia-luz com taças de vinho servidas para um jantar especial"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/25 to-primary/40"
              />
              <div className="absolute top-5 left-5 right-5 flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-light-tint/95 px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-primary">
                  <SparkleIcon className="h-3.5 w-3.5 text-tertiary-accent" />
                  #1 Seleção Exclusiva
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-surface-card/95 px-2.5 py-1 font-sans text-[12px] font-semibold text-primary">
                  <StarIcon className="h-3.5 w-3.5 text-tertiary-accent" />
                  4.9
                </span>
              </div>

              <div className="absolute bottom-5 left-5 right-5 flex flex-col gap-1.5 text-white">
                <span className="inline-flex items-center gap-1.5 font-sans text-[12px] font-semibold uppercase tracking-[0.06em] text-gold-light-tint">
                  <MapPinIcon className="h-3.5 w-3.5 text-tertiary-accent" />
                  Jardim Secreto &amp; Meia-luz • Asa Sul
                </span>
                <h3 className="font-serif text-[28px] font-medium leading-[34px]">
                  Villa Tevere
                </h3>
                <p className="font-sans text-[13px] leading-5 text-white/85">
                  Italiana Contemporânea • 12 min de distância • 100% compatível com Sem Glúten
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-7">
              <div className="flex flex-col gap-5">
                <div className="rounded-[0.75rem] border border-primary-container/10 bg-wine-soft-tint p-4 sm:p-5">
                  <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-primary-container">
                    Por que ir aqui nesta ocasião
                  </p>
                  <p className="mt-1.5 font-sans text-[15px] leading-6 text-on-surface">
                    O jardim interno iluminado por velas preserva a conversa sem pressa, com
                    carta italiana afinada ao perfil{" "}
                    <strong className="font-semibold text-primary-container">Pinot Noir</strong>{" "}
                    e opções artesanais seguras para restrição a glúten.
                  </p>
                </div>

                <div className="flex flex-col gap-3">
                  <h4 className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary">
                    O que pedir — Menu Degustação Sugerido
                  </h4>
                  <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                    <div className="rounded-[0.5rem] border border-border-delicate bg-canvas-cream p-3.5">
                      <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-on-surface-variant">
                        Entrada
                      </span>
                      <p className="mt-1 font-serif text-[16px] font-medium leading-5 text-primary">
                        Burrata com Figos &amp; Parma
                      </p>
                    </div>
                    <div className="rounded-[0.5rem] border border-border-delicate bg-canvas-cream p-3.5">
                      <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-on-surface-variant">
                        Principal
                      </span>
                      <p className="mt-1 font-serif text-[16px] font-medium leading-5 text-primary">
                        Risotto de Funghi Porcini
                      </p>
                    </div>
                    <div className="rounded-[0.5rem] border border-border-delicate bg-canvas-cream p-3.5">
                      <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-on-surface-variant">
                        Harmonização
                      </span>
                      <p className="mt-1 font-serif text-[16px] font-medium leading-5 text-primary">
                        Pinot Noir Reserva 2021
                      </p>
                    </div>
                  </div>
                </div>

                <div className="relative overflow-hidden rounded-[0.75rem] bg-primary-container p-5 text-white shadow-level-2">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex flex-col gap-1">
                      <span className="inline-flex items-center gap-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-tertiary-accent">
                        <TicketVoucherIcon className="h-4 w-4" />
                        Cortesia Exclusiva Gustus
                      </span>
                      <p className="font-serif text-[20px] font-medium leading-7">
                        2 Taças de Espumante Brut de boas-vindas
                      </p>
                      <p className="font-sans text-[12px] text-white/80">
                        Apresente o QR Code offline ao garçom • Código exemplo BSB-NOITE-9842
                      </p>
                    </div>

                    <Link
                      href="/modo-sair"
                      className="inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-[0.5rem] bg-surface-card px-4 font-sans text-[13px] font-semibold text-primary-container transition-colors duration-200 hover:bg-gold-light-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-accent cursor-pointer"
                    >
                      Explorar Modo Sair
                      <ArrowRightIcon className="h-4 w-4" />
                    </Link>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-delicate pt-4">
                <p className="font-sans text-[13px] text-on-surface-variant">
                  Inclui alternativas curadas <strong className="text-on-surface">#2</strong> e{" "}
                  <strong className="text-on-surface">#3</strong>, reserva no WhatsApp e rota direta.
                </p>
                <Link
                  href="/curador"
                  className="inline-flex items-center gap-1.5 font-sans text-[13px] font-semibold text-primary-container transition-colors duration-200 hover:text-secondary cursor-pointer"
                >
                  Comparar com Modo Casa no Curador
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12">
            <div className="relative min-h-[300px] lg:col-span-5 lg:min-h-[520px]">
              <Image
                src="/images/beverages/catena-zapata-malbec.jpg"
                alt="Mesa de jantar intimista em casa com vinho tinto, pão artesanal e vela acesa"
                fill
                sizes="(max-width: 1024px) 100vw, 42vw"
                className="object-cover"
              />
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-primary/90 via-primary/25 to-primary/35"
              />
              <div className="absolute top-5 left-5 right-5 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-light-tint/95 px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-primary">
                  <ClockIcon className="h-3.5 w-3.5 text-secondary" />
                  45 min de preparo
                </span>
                <span className="inline-flex items-center gap-1 rounded-full bg-surface-card/95 px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-primary-container">
                  <CheckIcon className="h-3.5 w-3.5 text-secondary-accent" />
                  100% Sem Glúten
                </span>
              </div>

              <div className="absolute bottom-5 left-5 right-5 flex flex-col gap-1.5 text-white">
                <span className="font-sans text-[12px] font-semibold uppercase tracking-[0.06em] text-gold-light-tint">
                  Dossiê Autoral • Para 2 pessoas
                </span>
                <h3 className="font-serif text-[28px] font-medium leading-[34px]">
                  Noite Italiana Contemporânea
                </h3>
                <p className="font-sans text-[13px] leading-5 text-white/85">
                  Menu em 3 tempos, adega parceira com entrega rápida e ambientação guiada.
                </p>
              </div>
            </div>

            <div className="flex flex-col justify-between gap-6 p-6 sm:p-8 lg:col-span-7">
              <div className="flex flex-col gap-5">
                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  <div className="rounded-[0.5rem] border border-border-delicate bg-canvas-cream p-3.5">
                    <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                      1º Tempo • 12 min
                    </span>
                    <p className="mt-1 font-serif text-[16px] font-medium leading-5 text-primary">
                      Carpaccio de Beterraba Assada
                    </p>
                  </div>
                  <div className="rounded-[0.5rem] border border-border-delicate bg-canvas-cream p-3.5">
                    <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                      2º Tempo • 25 min
                    </span>
                    <p className="mt-1 font-serif text-[16px] font-medium leading-5 text-primary">
                      Risotto de Cogumelos Frescos
                    </p>
                  </div>
                  <div className="rounded-[0.5rem] border border-border-delicate bg-canvas-cream p-3.5">
                    <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                      3º Tempo • 10 min
                    </span>
                    <p className="mt-1 font-serif text-[16px] font-medium leading-5 text-primary">
                      Panna Cotta de Frutas Vermelhas
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-[0.75rem] border border-border-delicate bg-wine-soft-tint/70 p-4">
                    <div className="flex items-center gap-2 text-primary-container">
                      <WineGlassIcon className="h-4 w-4 text-secondary" />
                      <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em]">
                        Curadoria da Adega • 16°C
                      </span>
                    </div>
                    <p className="mt-1.5 font-serif text-[17px] font-medium text-primary">
                      Garzón Reserva Pinot Noir
                    </p>
                    <p className="mt-1 font-sans text-[13px] leading-5 text-on-surface-variant">
                      Taninos macios e acidez viva para equilibrar a cremosidade do risotto.
                    </p>
                  </div>

                  <div className="rounded-[0.75rem] border border-border-delicate bg-gold-light-tint/75 p-4">
                    <div className="flex items-center gap-2 text-primary">
                      <MusicNoteIcon className="h-4 w-4 text-secondary" />
                      <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em]">
                        Atmosfera &amp; Trilha
                      </span>
                    </div>
                    <p className="mt-1.5 font-serif text-[17px] font-medium text-primary">
                      Jantar à Luz de Velas Acústico
                    </p>
                    <p className="mt-1 font-sans text-[13px] leading-5 text-on-surface-variant">
                      Meia-luz indireta + 2 velas cilíndricas sem aroma no centro da mesa.
                    </p>
                  </div>
                </div>

                <div className="rounded-[0.75rem] border border-border-delicate bg-canvas-cream p-4">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-primary-container">
                      Lista de compras interativa por gôndola
                    </span>
                    <span className="font-sans text-[12px] font-semibold text-secondary">
                      Exportável para WhatsApp
                    </span>
                  </div>
                  <ul className="mt-3 flex flex-col gap-2">
                    {HOME_SHOPPING_PREVIEW.map((item) => {
                      const isChecked = Boolean(checkedItems[item.id]);

                      return (
                        <li key={item.id}>
                          <button
                            type="button"
                            onClick={() => toggleItem(item.id)}
                            aria-pressed={isChecked}
                            className="flex w-full min-h-[40px] items-center justify-between gap-3 rounded-[0.5rem] border border-border-delicate bg-surface-card px-3 py-2 text-left transition-colors duration-200 hover:bg-surface-cream-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30 cursor-pointer"
                          >
                            <span className="flex items-center gap-2.5">
                              <span
                                className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-[0.25rem] border transition-colors duration-200 ${
                                  isChecked
                                    ? "border-secondary-accent bg-secondary-accent text-white"
                                    : "border-border-delicate bg-canvas-cream"
                                }`}
                              >
                                {isChecked ? <CheckIcon className="h-3.5 w-3.5" /> : null}
                              </span>
                              <span
                                className={`font-sans text-[13px] ${
                                  isChecked
                                    ? "text-on-surface-variant line-through"
                                    : "text-on-surface"
                                }`}
                              >
                                {item.label}
                              </span>
                            </span>
                            <span className="shrink-0 rounded-full bg-gold-light-tint px-2.5 py-0.5 font-sans text-[11px] font-semibold text-secondary">
                              {item.aisle}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-delicate pt-4">
                <p className="font-sans text-[13px] text-on-surface-variant">
                  Clique nos ingredientes acima para testar o checklist real do Modo Casa.
                </p>
                <Link
                  href="/modo-casa"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[0.5rem] bg-primary-container px-4 font-sans text-[13px] font-semibold text-white transition-colors duration-200 hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/40 cursor-pointer"
                >
                  Gerar meu Dossiê em Casa
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
