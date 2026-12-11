"use client";

import Link from "next/link";
import { useState } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { useAuth } from "@/context/AuthContext";
import { ArrowRightIcon, CloseIcon, MenuIcon } from "./LandingIcons";
import { LANDING_NAV_LINKS } from "./landingData";

/**
 * Floating editorial navigation bar for the Gustus landing page with skip link and mobile drawer.
 */
export function LandingNavbar() {
  const { user, isLoading } = useAuth();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <>
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 focus:z-50 focus:rounded-[0.5rem] focus:bg-primary-container focus:px-4 focus:py-2.5 focus:font-sans focus:text-[13px] focus:font-semibold focus:text-white focus:shadow-level-2 focus:outline-none focus:ring-2 focus:ring-tertiary-accent"
      >
        Pular para o conteúdo principal
      </a>

      <header className="fixed top-4 inset-x-4 z-40">
        <div className="mx-auto max-w-[1200px] rounded-[1rem] border border-border-delicate/90 bg-canvas-cream/92 px-4 py-3 shadow-level-2 backdrop-blur-md sm:px-6">
          <div className="flex items-center justify-between gap-4">
            <Link
              href="/"
              aria-label="Gustus — Página inicial"
              className="flex items-center shrink-0 rounded-[0.5rem] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30"
            >
              <BrandLogo variant="horizontal-light" size="sm" priority />
            </Link>

            <nav
              aria-label="Navegação da landing page"
              className="hidden lg:flex items-center gap-7"
            >
              {LANDING_NAV_LINKS.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="font-sans text-[13px] font-semibold tracking-[0.02em] text-on-surface-variant transition-colors duration-200 hover:text-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30 rounded-[0.25rem] px-1 py-1"
                >
                  {item.label}
                </a>
              ))}
            </nav>

            <div className="hidden sm:flex items-center gap-2.5">
              {isLoading ? (
                <span
                  aria-hidden="true"
                  className="h-10 w-36 rounded-[0.5rem] bg-wine-soft-tint/70 animate-pulse motion-reduce:animate-none"
                />
              ) : user ? (
                <Link
                  href="/curador"
                  className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[0.5rem] bg-primary-container px-4 py-2 font-sans text-[13px] font-semibold text-white transition-colors duration-200 hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/40 cursor-pointer"
                >
                  Abrir Curador
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              ) : (
                <>
                  <Link
                    href="/login"
                    className="inline-flex min-h-[44px] items-center justify-center rounded-[0.5rem] px-3.5 py-2 font-sans text-[13px] font-semibold text-on-surface-charcoal transition-colors duration-200 hover:bg-wine-soft-tint hover:text-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30 cursor-pointer"
                  >
                    Entrar
                  </Link>
                  <Link
                    href="/curador"
                    className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-[0.5rem] bg-primary-container px-4 py-2 font-sans text-[13px] font-semibold text-white shadow-level-1 transition-colors duration-200 hover:bg-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/40 cursor-pointer"
                  >
                    Planejar noite
                    <ArrowRightIcon className="h-4 w-4" />
                  </Link>
                </>
              )}
            </div>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((open) => !open)}
              aria-expanded={mobileMenuOpen}
              aria-controls="landing-mobile-menu"
              aria-label={mobileMenuOpen ? "Fechar menu" : "Abrir menu"}
              className="lg:hidden inline-flex h-11 w-11 items-center justify-center rounded-[0.5rem] border border-border-delicate bg-surface-card text-primary-container transition-colors duration-200 hover:bg-wine-soft-tint focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-container/30 cursor-pointer"
            >
              {mobileMenuOpen ? <CloseIcon /> : <MenuIcon />}
            </button>
          </div>

          {mobileMenuOpen ? (
            <div
              id="landing-mobile-menu"
              className="lg:hidden mt-3 border-t border-border-delicate pt-3 pb-1 flex flex-col gap-2"
            >
              <nav
                aria-label="Navegação mobile"
                className="flex flex-col gap-1"
              >
                {LANDING_NAV_LINKS.map((item) => (
                  <a
                    key={item.href}
                    href={item.href}
                    onClick={closeMobileMenu}
                    className="flex min-h-[44px] items-center rounded-[0.5rem] px-3 font-sans text-[15px] font-semibold text-on-surface transition-colors duration-200 hover:bg-wine-soft-tint hover:text-primary-container"
                  >
                    {item.label}
                  </a>
                ))}
              </nav>

              <div className="mt-2 flex flex-col gap-2 border-t border-border-delicate pt-3 sm:hidden">
                <Link
                  href="/curador"
                  onClick={closeMobileMenu}
                  className="inline-flex min-h-[48px] items-center justify-center gap-2 rounded-[0.5rem] bg-primary-container px-4 font-sans text-[15px] font-semibold text-white transition-colors duration-200 hover:bg-primary"
                >
                  {user ? "Abrir Curador" : "Planejar minha noite"}
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                {!user ? (
                  <Link
                    href="/login"
                    onClick={closeMobileMenu}
                    className="inline-flex min-h-[48px] items-center justify-center rounded-[0.5rem] border-[1.5px] border-secondary-accent px-4 font-sans text-[15px] font-semibold text-secondary transition-colors duration-200 hover:bg-wine-soft-tint"
                  >
                    Entrar na minha conta
                  </Link>
                ) : null}
              </div>
            </div>
          ) : null}
        </div>
      </header>
    </>
  );
}
