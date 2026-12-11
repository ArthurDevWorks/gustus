import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";
import { HeaderAuthStatus } from "./HeaderAuthStatus";

export interface AppShellProps {
  children: ReactNode;
}

const DESKTOP_LINKS = [
  { href: "/curador", label: "Curador" },
  { href: "/modo-sair", label: "Modo Sair" },
  { href: "/modo-casa", label: "Modo Casa" },
  { href: "/bebidas", label: "Guia de Bebidas" },
  { href: "/vouchers", label: "Vouchers" },
];

/**
 * Responsive application shell enforcing 1200px desktop width and 20px mobile gutters.
 */
export function AppShell({ children }: AppShellProps) {
  return (
    <div className="flex min-h-screen flex-col bg-canvas-cream text-on-surface">
      <header className="sticky top-0 z-40 border-b border-border-delicate bg-canvas-cream/95 backdrop-blur-md">
        <div className="mx-auto flex h-[72px] md:h-[76px] w-full max-w-[1200px] items-center justify-between px-5 md:px-12">
          <Link
            href="/"
            aria-label="Gustus — Página inicial"
            className="flex items-center shrink-0"
          >
            <BrandLogo variant="horizontal-light" size="md" priority />
          </Link>

          <nav
            aria-label="Navegação editorial desktop"
            className="hidden md:flex items-center gap-6"
          >
            {DESKTOP_LINKS.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="font-sans text-[13px] font-semibold tracking-[0.02em] text-on-surface-variant transition-colors hover:text-primary-container"
              >
                {link.label}
              </Link>
            ))}
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/bebidas"
              className="md:hidden inline-flex items-center rounded-full border border-border-delicate bg-surface-card px-3 py-1.5 font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-primary-container hover:bg-wine-soft-tint"
            >
              Bebidas
            </Link>
            <HeaderAuthStatus />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1200px] flex-1 px-5 py-6 pb-24 md:px-12 md:py-10 md:pb-12">
        {children}
      </main>
    </div>
  );
}
