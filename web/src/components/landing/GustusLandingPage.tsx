import Image from "next/image";
import Link from "next/link";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { DualModeShowcase } from "./DualModeShowcase";
import { LandingFaq } from "./LandingFaq";
import {
  ArrowRightIcon,
  CheckIcon,
  MapPinIcon,
  ShieldCheckIcon,
  SparkleIcon,
  StarIcon,
  TicketVoucherIcon,
  WineGlassIcon,
} from "./LandingIcons";
import {
  BEVERAGE_SPOTLIGHTS,
  BRASILIA_REGIONS,
  HERO_METRICS,
  JOURNEY_STEPS,
  PARTNER_HIGHLIGHTS,
  SIGNED_COLLECTIONS,
  TESTIMONIALS,
  VALUE_PILLARS,
} from "./landingData";
import { LandingNavbar } from "./LandingNavbar";

const QR_MATRIX_PREVIEW = [
  1, 1, 1, 0, 1, 0, 1, 1, 1,
  1, 0, 1, 1, 0, 1, 1, 0, 1,
  1, 1, 1, 0, 1, 0, 1, 1, 1,
  0, 1, 0, 1, 1, 1, 0, 1, 0,
  1, 0, 1, 1, 0, 1, 1, 0, 1,
  0, 1, 1, 0, 1, 0, 0, 1, 1,
  1, 1, 1, 0, 1, 1, 1, 0, 1,
  1, 0, 1, 1, 0, 0, 1, 1, 0,
  1, 1, 1, 0, 1, 1, 0, 1, 1,
] as const;

/**
 * Full-page editorial landing experience for Gustus ("Intimate Fine Dining Concierge").
 */
export function GustusLandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-canvas-cream text-on-surface">
      <LandingNavbar />

      <main id="conteudo-principal" className="pt-28 sm:pt-32">
        {/* Chapter 1: Hero */}
        <section
          aria-labelledby="hero-heading"
          className="mx-auto w-full max-w-[1200px] px-5 pb-16 sm:px-8 md:px-12 md:pb-24"
        >
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-10">
            <div className="flex flex-col gap-6 lg:col-span-6">
              <h1
                id="hero-heading"
                className="font-serif text-[36px] font-semibold leading-[44px] tracking-[-0.015em] text-primary sm:text-[46px] sm:leading-[54px] lg:text-[52px] lg:leading-[60px] lg:tracking-[-0.02em]"
              >
                Sua comemoração perfeita, planejada em cada detalhe.
              </h1>

              <p className="max-w-[540px] font-sans text-[16px] leading-[27px] text-on-surface-variant sm:text-[18px] sm:leading-[29px]">
                O <strong className="font-semibold text-primary-container">Gustus</strong>{" "}
                cruza o perfil sensorial de quem divide a mesa, restrições alimentares e o
                clima da ocasião para entregar um{" "}
                <strong className="font-semibold text-on-surface">Dossiê da Noite</strong>{" "}
                completo — para sair nos melhores salões de Brasília ou cozinhar em casa.
              </p>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center">
                <Link
                  href="/curador"
                  className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-[0.5rem] bg-primary-container px-6 font-sans text-[15px] font-semibold tracking-[0.01em] text-white shadow-level-2 transition-colors duration-200 hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/40 cursor-pointer"
                >
                  Planejar minha noite agora
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/bebidas"
                  className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-[0.5rem] border-[1.5px] border-secondary-accent bg-transparent px-5 font-sans text-[15px] font-semibold text-secondary transition-colors duration-200 hover:bg-wine-soft-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-accent/40 cursor-pointer"
                >
                  <WineGlassIcon className="h-4 w-4 text-secondary-accent" />
                  Explorar Guia de Bebidas
                </Link>
              </div>

              <div className="flex items-center gap-2 font-sans text-[13px] text-on-surface-variant">
                <ShieldCheckIcon className="h-4 w-4 shrink-0 text-secondary" />
                <span>
                  Acesso livre ao Curador • Sem CPF no cadastro — solicitado apenas no 1º resgate de cortesia.
                </span>
              </div>

              <dl className="mt-2 grid grid-cols-3 gap-4 border-t border-border-delicate pt-6">
                {HERO_METRICS.map((metric) => (
                  <div key={metric.label} className="flex flex-col gap-0.5">
                    <dt className="order-2 font-sans text-[12px] leading-4 text-on-surface-variant">
                      {metric.label}
                    </dt>
                    <dd className="order-1 font-serif text-[24px] font-semibold leading-8 text-primary-container sm:text-[28px]">
                      {metric.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="relative lg:col-span-6">
              <div className="overflow-hidden rounded-[1rem] border border-border-delicate bg-surface-card shadow-level-3">
                <div className="relative aspect-[4/3] w-full sm:aspect-[16/10]">
                  <Image
                    src="/images/places/cave-planalto-selecoes.jpg"
                    alt="Ambiente intimista de alta gastronomia e adega selecionada pelo Gustus em Brasília"
                    fill
                    priority
                    sizes="(max-width: 1024px) 100vw, 50vw"
                    className="object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-primary/50 to-transparent"
                  />

                  <div className="absolute top-4 left-4 right-4 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-canvas-cream/95 px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-primary-container shadow-level-1">
                      <SparkleIcon className="h-3.5 w-3.5 text-tertiary-accent" />
                      Dossiê da Noite • Pronto
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary-container/90 px-3 py-1 font-sans text-[11px] font-semibold text-gold-light-tint backdrop-blur-sm">
                      Asa Sul • Lago Sul
                    </span>
                  </div>
                </div>

                <div className="border-t border-border-delicate bg-surface-card p-4 text-on-surface sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-col gap-1">
                      <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                        Curadoria para Marina • Sem Glúten &amp; Pinot Noir
                      </span>
                      <p className="font-serif text-[20px] font-medium leading-6 text-primary sm:text-[22px]">
                        Villa Tevere ou Noite Italiana em Casa
                      </p>
                    </div>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-gold-light-tint px-2.5 py-1 font-sans text-[11px] font-semibold text-primary">
                      <TicketVoucherIcon className="h-3.5 w-3.5 text-secondary" />
                      2 Taças Brut
                    </span>
                  </div>

                  <div className="mt-3 flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-wine-soft-tint px-2.5 py-1 font-sans text-[11px] font-semibold text-primary-container">
                      <CheckIcon className="h-3 w-3" />
                      Menu 3 tempos
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-wine-soft-tint px-2.5 py-1 font-sans text-[11px] font-semibold text-primary-container">
                      <CheckIcon className="h-3 w-3" />
                      Harmonização guiada
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full bg-wine-soft-tint px-2.5 py-1 font-sans text-[11px] font-semibold text-primary-container">
                      <CheckIcon className="h-3 w-3" />
                      QR Code offline
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Chapter 2: Editorial Value Pillars */}
        <section
          aria-labelledby="pilares-heading"
          className="border-y border-border-delicate bg-surface-card py-16 md:py-20"
        >
          <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 md:px-12">
            <div className="max-w-2xl flex flex-col gap-2.5">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary">
                Por que Gustus
              </span>
              <h2
                id="pilares-heading"
                className="font-serif text-[28px] font-medium leading-[36px] text-primary md:text-[36px] md:leading-[44px] tracking-[-0.015em]"
              >
                Não é mais uma lista fria de restaurantes ou receitas soltas.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {VALUE_PILLARS.map((pillar) => (
                <article
                  key={pillar.title}
                  className="flex flex-col justify-between gap-5 rounded-[0.75rem] border border-border-delicate bg-canvas-cream p-6 shadow-level-1"
                >
                  <div className="flex flex-col gap-3">
                    <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary">
                      {pillar.eyebrow}
                    </span>
                    <h3 className="font-serif text-[22px] font-medium leading-7 text-primary">
                      {pillar.title}
                    </h3>
                    <p className="font-sans text-[15px] leading-6 text-on-surface-variant">
                      {pillar.description}
                    </p>
                  </div>
                  <div className="border-t border-border-delicate pt-3.5">
                    <span className="inline-flex items-center gap-1.5 font-sans text-[12px] font-semibold text-primary-container">
                      <CheckIcon className="h-4 w-4 text-secondary-accent" />
                      {pillar.metric}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* Chapter 3: Interactive Dual-Mode Showcase */}
        <section
          id="modos"
          aria-label="Demonstração interativa dos modos Sair e Casa"
          className="scroll-mt-28 mx-auto w-full max-w-[1200px] px-5 py-16 sm:px-8 md:px-12 md:py-24"
        >
          <DualModeShowcase />
        </section>

        {/* Chapter 4: How It Works Timeline */}
        <section
          id="como-funciona"
          aria-labelledby="como-funciona-heading"
          className="scroll-mt-28 border-y border-border-delicate bg-surface-card py-16 md:py-24"
        >
          <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 md:px-12">
            <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
              <div className="max-w-2xl flex flex-col gap-2.5">
                <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary">
                  Ritual de Curadoria
                </span>
                <h2
                  id="como-funciona-heading"
                  className="font-serif text-[28px] font-medium leading-[36px] text-primary md:text-[36px] md:leading-[44px] tracking-[-0.015em]"
                >
                  Do convite à última taça em três passos simples.
                </h2>
              </div>
              <Link
                href="/curador"
                className="inline-flex min-h-[44px] w-fit items-center gap-2 font-sans text-[14px] font-semibold text-primary-container transition-colors duration-200 hover:text-secondary cursor-pointer"
              >
                Testar o Hub do Curador
                <ArrowRightIcon className="h-4 w-4" />
              </Link>
            </div>

            <ol className="relative mt-12 grid grid-cols-1 gap-6 md:grid-cols-3 md:gap-8">
              <div
                aria-hidden="true"
                className="hidden md:block absolute top-6 left-12 right-12 border-t-2 border-dashed border-border-delicate"
              />
              {JOURNEY_STEPS.map((step) => (
                <li
                  key={step.number}
                  className="relative flex flex-col gap-4 rounded-[0.75rem] border border-border-delicate bg-canvas-cream p-6 shadow-level-1"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-primary-container font-serif text-[18px] font-semibold text-gold-light-tint shadow-level-1">
                      {step.number}
                    </span>
                    <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary">
                      Etapa {step.number}
                    </span>
                  </div>
                  <h3 className="font-serif text-[22px] font-medium leading-7 text-primary">
                    {step.title}
                  </h3>
                  <p className="font-sans text-[15px] leading-6 text-on-surface-variant">
                    {step.description}
                  </p>
                  <p className="mt-auto rounded-[0.5rem] bg-wine-soft-tint/80 px-3.5 py-2.5 font-sans text-[12px] font-semibold text-primary-container">
                    {step.detail}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Chapter 5: Distrito Federal & Exclusive Voucher Ticket */}
        <section
          id="vouchers"
          aria-labelledby="vouchers-heading"
          className="scroll-mt-28 bg-primary-container py-16 text-white md:py-24"
        >
          <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 md:px-12">
            <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
              <div className="flex flex-col gap-6 lg:col-span-7">
                <span className="inline-flex w-fit items-center gap-2 rounded-full border border-tertiary-accent/35 bg-primary/60 px-3.5 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-tertiary-accent">
                  <MapPinIcon className="h-3.5 w-3.5" />
                  Lançamento Brasília • DF
                </span>

                <h2
                  id="vouchers-heading"
                  className="font-serif text-[28px] font-medium leading-[36px] text-white md:text-[38px] md:leading-[46px] tracking-[-0.015em]"
                >
                  Salões selecionados na capital com cortesias que valorizam a sua mesa.
                </h2>

                <p className="max-w-xl font-sans text-[16px] leading-[26px] text-white/85">
                  Nada de cupons genéricos. Cada casa parceira no Distrito Federal oferece um
                  gesto real de hospitalidade — de taças de espumante Brut a sobremesas
                  autorais — validado direto no salão com sua Carteira de Vouchers.
                </p>

                <div className="flex flex-wrap gap-2">
                  {BRASILIA_REGIONS.map((region) => (
                    <span
                      key={region}
                      className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 font-sans text-[12px] font-semibold text-gold-light-tint"
                    >
                      {region}
                    </span>
                  ))}
                </div>

                <div className="grid grid-cols-1 gap-3 pt-1 sm:grid-cols-3">
                  {PARTNER_HIGHLIGHTS.map((partner) => (
                    <div
                      key={partner.name}
                      className="flex flex-col justify-between gap-2.5 rounded-[0.75rem] border border-white/15 bg-primary/55 p-4"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-serif text-[18px] font-medium leading-6 text-white">
                            {partner.name}
                          </p>
                          <p className="font-sans text-[12px] text-gold-light-tint/85">
                            {partner.region} • {partner.cuisine}
                          </p>
                        </div>
                        <span className="inline-flex items-center gap-1 rounded-full bg-white/10 px-2 py-0.5 font-sans text-[11px] font-semibold text-tertiary-accent">
                          <StarIcon className="h-3 w-3" />
                          {partner.rating}
                        </span>
                      </div>
                      <p className="border-t border-white/10 pt-2.5 font-sans text-[12px] leading-4 text-white/85">
                        {partner.courtesy}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <Link
                    href="/vouchers"
                    className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[0.5rem] bg-surface-card px-5 font-sans text-[14px] font-semibold text-primary-container shadow-level-2 transition-colors duration-200 hover:bg-gold-light-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-accent cursor-pointer"
                  >
                    Ver Carteira de Vouchers
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/modo-sair"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-[0.5rem] border border-white/30 px-5 font-sans text-[14px] font-semibold text-white transition-colors duration-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-accent cursor-pointer"
                  >
                    Explorar casas parceiras
                  </Link>
                </div>
              </div>

              {/* Deckle-Edge Ticket Voucher Showcase */}
              <div className="lg:col-span-5">
                <div className="relative mx-auto max-w-[400px] overflow-hidden rounded-[1rem] bg-surface-card text-on-surface shadow-level-3">
                  <div className="bg-primary px-6 py-5 text-white">
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-tertiary-accent">
                        <TicketVoucherIcon className="h-4 w-4" />
                        Voucher Ativo Gustus
                      </span>
                      <span className="rounded-full bg-white/15 px-2.5 py-0.5 font-sans text-[11px] font-semibold text-gold-light-tint">
                        Modo Offline
                      </span>
                    </div>
                    <h3 className="mt-2 font-serif text-[26px] font-medium leading-8">
                      Villa Tevere
                    </h3>
                    <p className="mt-1 font-sans text-[13px] text-white/80">
                      CLS 115 Bloco A Loja 02 • Asa Sul
                    </p>
                  </div>

                  <div className="px-6 py-5">
                    <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                      Cortesia garantida para o casal
                    </span>
                    <p className="mt-1 font-serif text-[20px] font-medium leading-7 text-primary">
                      2 Taças de Espumante Brut de boas-vindas
                    </p>
                    <p className="mt-2 font-sans text-[13px] leading-5 text-on-surface-variant">
                      Apresente ao maître ou garçom na chegada. Válido mediante consumo de prato
                      principal.
                    </p>
                  </div>

                  {/* Perforated deckle-edge divider */}
                  <div className="relative flex items-center px-6">
                    <span
                      aria-hidden="true"
                      className="absolute -left-3 h-6 w-6 rounded-full bg-primary-container"
                    />
                    <span
                      aria-hidden="true"
                      className="w-full border-t-2 border-dashed border-border-delicate"
                    />
                    <span
                      aria-hidden="true"
                      className="absolute -right-3 h-6 w-6 rounded-full bg-primary-container"
                    />
                  </div>

                  <div className="flex items-center justify-between gap-4 px-6 py-5">
                    <div className="flex flex-col gap-1">
                      <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-on-surface-variant">
                        Código do Salão
                      </span>
                      <span className="font-mono text-[18px] font-semibold tracking-[0.06em] text-primary-container">
                        BSB-NOITE-9842
                      </span>
                      <span className="font-sans text-[12px] text-secondary">
                        Salvo no dispositivo
                      </span>
                    </div>

                    <div
                      aria-label="Ilustração de QR Code de alto contraste para leitura no salão"
                      role="img"
                      className="grid grid-cols-9 gap-0.5 rounded-[0.5rem] border border-border-delicate bg-white p-2.5 shadow-level-1"
                    >
                      {QR_MATRIX_PREVIEW.map((cell, index) => (
                        <span
                          key={index}
                          className={`h-2 w-2 rounded-[1px] ${
                            cell === 1 ? "bg-primary" : "bg-transparent"
                          }`}
                        />
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Chapter 6: Beverage & Sommelier Guide */}
        <section
          id="bebidas"
          aria-labelledby="bebidas-heading"
          className="scroll-mt-28 mx-auto w-full max-w-[1200px] px-5 py-16 sm:px-8 md:px-12 md:py-24"
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl flex flex-col gap-2.5">
              <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-gold-light-tint px-3.5 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary">
                <WineGlassIcon className="h-3.5 w-3.5" />
                Guia Sensorial de Bebidas
              </span>
              <h2
                id="bebidas-heading"
                className="font-serif text-[28px] font-medium leading-[36px] text-primary md:text-[36px] md:leading-[44px] tracking-[-0.015em]"
              >
                Escolha vinhos, espumantes, whiskies e drinks com confiança.
              </h2>
              <p className="font-sans text-[15px] leading-6 text-on-surface-variant">
                Cada rótulo traz ficha visual, olfato, paladar, finalização, temperatura exata,
                taça ideal e link de entrega rápida em adegas parceiras do DF.
              </p>
            </div>

            <Link
              href="/bebidas"
              className="inline-flex min-h-[48px] w-fit shrink-0 items-center justify-center gap-2 rounded-[0.5rem] border-[1.5px] border-secondary-accent px-5 font-sans text-[14px] font-semibold text-secondary transition-colors duration-200 hover:bg-wine-soft-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary-accent/40 cursor-pointer"
            >
              Abrir catálogo completo
              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {BEVERAGE_SPOTLIGHTS.map((beverage) => (
              <Link
                key={beverage.slug}
                href={`/bebidas/${beverage.slug}`}
                className="group flex flex-col overflow-hidden rounded-[0.75rem] border border-border-delicate bg-surface-card shadow-level-1 transition-all duration-200 hover:border-secondary-accent/60 hover:shadow-level-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30 cursor-pointer"
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-primary">
                  <Image
                    src={beverage.imageSrc}
                    alt={beverage.imageAlt}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                    className="object-cover transition-opacity duration-200 group-hover:opacity-95"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-primary/55 to-transparent"
                  />
                  <span className="absolute top-3 left-3 rounded-full bg-canvas-cream/95 px-2.5 py-1 font-sans text-[11px] font-semibold text-primary-container">
                    {beverage.category}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-2.5 p-5">
                  <div>
                    <p className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                      {beverage.origin}
                    </p>
                    <h3 className="mt-1 font-serif text-[20px] font-medium leading-6 text-primary transition-colors duration-200 group-hover:text-primary-container">
                      {beverage.name}
                    </h3>
                  </div>

                  <p className="font-sans text-[13px] leading-5 text-on-surface-variant">
                    {beverage.tastingNote}
                  </p>

                  <div className="mt-auto flex items-center justify-between border-t border-border-delicate pt-3">
                    <span className="font-sans text-[12px] font-semibold text-on-surface-variant">
                      Serviço: <strong className="text-primary">{beverage.servingTemp}</strong>
                    </span>
                    <ArrowRightIcon className="h-4 w-4 text-secondary transition-transform duration-200 group-hover:translate-x-0.5 motion-reduce:transition-none" />
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </section>

        {/* Chapter 7: Signed Collections & Social Proof */}
        <section
          aria-labelledby="curadores-heading"
          className="border-y border-border-delicate bg-surface-card py-16 md:py-24"
        >
          <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 md:px-12">
            <div className="max-w-2xl flex flex-col gap-2.5">
              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary">
                Coleções Assinadas &amp; Histórias Reais
              </span>
              <h2
                id="curadores-heading"
                className="font-serif text-[28px] font-medium leading-[36px] text-primary md:text-[36px] md:leading-[44px] tracking-[-0.015em]"
              >
                Roteiros com assinatura de sommeliers e aprovados por casais de Brasília.
              </h2>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {SIGNED_COLLECTIONS.map((collection) => (
                <article
                  key={collection.title}
                  className="flex flex-col justify-between gap-4 rounded-[0.75rem] border border-border-delicate bg-canvas-cream p-6 shadow-level-1"
                >
                  <div className="flex flex-col gap-2.5">
                    <span className="inline-flex w-fit items-center rounded-full bg-gold-light-tint px-3 py-1 font-sans text-[11px] font-semibold text-primary">
                      {collection.courtesiesCount}
                    </span>
                    <h3 className="font-serif text-[21px] font-medium leading-7 text-primary">
                      {collection.title}
                    </h3>
                    <p className="font-sans text-[14px] leading-6 text-on-surface-variant">
                      {collection.subtitle}
                    </p>
                  </div>

                  <div className="flex items-center justify-between border-t border-border-delicate pt-4">
                    <div>
                      <p className="font-sans text-[13px] font-semibold text-primary-container">
                        {collection.curatorName}
                      </p>
                      <p className="font-sans text-[12px] text-on-surface-variant">
                        {collection.curatorRole} • {collection.curatorHandle}
                      </p>
                    </div>
                  </div>
                </article>
              ))}
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
              {TESTIMONIALS.map((testimonial) => (
                <figure
                  key={testimonial.author}
                  className="flex flex-col justify-between gap-4 rounded-[0.75rem] border border-border-delicate bg-wine-soft-tint/45 p-6"
                >
                  <blockquote className="font-serif text-[17px] italic leading-7 text-primary">
                    “{testimonial.quote}”
                  </blockquote>
                  <figcaption className="flex items-center justify-between border-t border-border-delicate pt-3.5">
                    <div>
                      <p className="font-sans text-[13px] font-semibold text-on-surface">
                        {testimonial.author}
                      </p>
                      <p className="font-sans text-[12px] text-on-surface-variant">
                        {testimonial.occasion} • {testimonial.region}
                      </p>
                    </div>
                  </figcaption>
                </figure>
              ))}
            </div>
          </div>
        </section>

        {/* Chapter 8: FAQ */}
        <section
          aria-labelledby="faq-heading"
          className="mx-auto w-full max-w-[920px] px-5 py-16 sm:px-8 md:py-24"
        >
          <div className="text-center flex flex-col items-center gap-2.5">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary">
              Dúvidas Frequentes
            </span>
            <h2
              id="faq-heading"
              className="font-serif text-[28px] font-medium leading-[36px] text-primary md:text-[36px] md:leading-[44px] tracking-[-0.015em]"
            >
              Tudo transparente antes da sua primeira reserva.
            </h2>
          </div>

          <div className="mt-10">
            <LandingFaq />
          </div>
        </section>

        {/* Chapter 9: Climax CTA */}
        <section
          aria-labelledby="climax-cta-heading"
          className="mx-auto w-full max-w-[1200px] px-5 pb-20 sm:px-8 md:px-12 md:pb-28"
        >
          <div className="relative overflow-hidden rounded-[1.25rem] bg-primary-container px-6 py-12 text-center text-white shadow-level-3 sm:px-12 sm:py-16">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute -top-24 left-1/2 h-64 w-64 -translate-x-1/2 rounded-full bg-tertiary-accent/15 blur-3xl"
            />
            <div className="relative mx-auto flex max-w-2xl flex-col items-center gap-5">
              <BrandLogo variant="emblem-dark" size="md" alt="Emblema Gustus" />

              <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.08em] text-tertiary-accent">
                Sua próxima noite começa aqui
              </span>

              <h2
                id="climax-cta-heading"
                className="font-serif text-[30px] font-medium leading-[38px] text-white sm:text-[40px] sm:leading-[48px] tracking-[-0.015em]"
              >
                Pronto para viver uma noite inesquecível sem gastar horas decidindo?
              </h2>

              <p className="max-w-xl font-sans text-[16px] leading-7 text-white/85">
                Abra o Hub do Curador gratuitamente, escolha o clima da ocasião e receba seu
                Dossiê da Noite completo em menos de um minuto.
              </p>

              <div className="mt-2 flex w-full flex-col justify-center gap-3 sm:w-auto sm:flex-row">
                <Link
                  href="/curador"
                  className="inline-flex min-h-[52px] items-center justify-center gap-2.5 rounded-[0.5rem] bg-surface-card px-7 font-sans text-[15px] font-semibold text-primary-container shadow-level-2 transition-colors duration-200 hover:bg-gold-light-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-accent cursor-pointer"
                >
                  Começar minha curadoria
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <Link
                  href="/cadastro"
                  className="inline-flex min-h-[52px] items-center justify-center rounded-[0.5rem] border border-white/35 px-7 font-sans text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-tertiary-accent cursor-pointer"
                >
                  Criar conta gratuita
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="border-t border-border-delicate bg-surface-card py-12 text-on-surface">
        <div className="mx-auto w-full max-w-[1200px] px-5 sm:px-8 md:px-12">
          <div className="grid grid-cols-1 gap-10 md:grid-cols-12">
            <div className="flex flex-col gap-4 md:col-span-5">
              <Link
                href="/"
                aria-label="Gustus — Voltar ao topo"
                className="w-fit"
              >
                <BrandLogo variant="horizontal-light" size="md" />
              </Link>
              <p className="max-w-sm font-sans text-[14px] leading-6 text-on-surface-variant">
                Concierge digital e plataforma de curadoria gastronômica e sensorial para
                ocasiões especiais a dois no Distrito Federal.
              </p>
              <p className="font-sans text-[13px] font-semibold text-primary-container">
                Atendimento &amp; Parcerias:{" "}
                <a
                  href="mailto:contato@gustus.com.br"
                  className="underline decoration-secondary-accent underline-offset-4 transition-colors duration-200 hover:text-secondary"
                >
                  contato@gustus.com.br
                </a>
              </p>
            </div>

            <div className="flex flex-col gap-3 md:col-span-3">
              <h2 className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary">
                Experiência
              </h2>
              <ul className="flex flex-col gap-2 font-sans text-[14px] text-on-surface-variant">
                <li>
                  <Link
                    href="/curador"
                    className="transition-colors duration-200 hover:text-primary-container"
                  >
                    Hub do Curador
                  </Link>
                </li>
                <li>
                  <Link
                    href="/modo-sair"
                    className="transition-colors duration-200 hover:text-primary-container"
                  >
                    Modo Sair (DF)
                  </Link>
                </li>
                <li>
                  <Link
                    href="/modo-casa"
                    className="transition-colors duration-200 hover:text-primary-container"
                  >
                    Modo Casa (Autoral)
                  </Link>
                </li>
                <li>
                  <Link
                    href="/bebidas"
                    className="transition-colors duration-200 hover:text-primary-container"
                  >
                    Guia de Bebidas
                  </Link>
                </li>
                <li>
                  <Link
                    href="/vouchers"
                    className="transition-colors duration-200 hover:text-primary-container"
                  >
                    Carteira de Vouchers
                  </Link>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-3 md:col-span-2">
              <h2 className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary">
                Conta
              </h2>
              <ul className="flex flex-col gap-2 font-sans text-[14px] text-on-surface-variant">
                <li>
                  <Link
                    href="/login"
                    className="transition-colors duration-200 hover:text-primary-container"
                  >
                    Entrar
                  </Link>
                </li>
                <li>
                  <Link
                    href="/cadastro"
                    className="transition-colors duration-200 hover:text-primary-container"
                  >
                    Criar conta
                  </Link>
                </li>
              </ul>
            </div>

            <div className="flex flex-col gap-3 md:col-span-2">
              <h2 className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary">
                Cobertura DF
              </h2>
              <ul className="flex flex-col gap-1.5 font-sans text-[13px] text-on-surface-variant">
                {BRASILIA_REGIONS.map((region) => (
                  <li key={region}>{region}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="mt-10 flex flex-col items-start justify-between gap-3 border-t border-border-delicate pt-6 font-sans text-[12px] text-on-surface-variant sm:flex-row sm:items-center">
            <p>© 2026 Gustus • Experiências &amp; Curadoria Gastronômica.</p>
            <p>Brasília, Distrito Federal • Intimate Fine Dining Concierge</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
