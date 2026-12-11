"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface NavItem {
  href: string;
  label: string;
  icon: ReactNode;
}

const NAV_ITEMS: NavItem[] = [
  {
    href: "/",
    label: "Curador",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        className="h-5 w-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M8 3h8l1 5a5 5 0 0 1-10 0L8 3Zm4 10v7m-4 0h8"
        />
      </svg>
    ),
  },
  {
    href: "/modo-sair",
    label: "Modo Sair",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        className="h-5 w-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M7 3v8a3 3 0 0 0 3 3v7m4-18v18m3-18v6a2 2 0 0 1-2 2h-1"
        />
      </svg>
    ),
  },
  {
    href: "/modo-casa",
    label: "Modo Casa",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        className="h-5 w-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M3 12h13a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4Zm13 0 5-2M6 8c0-1.5 1.5-2 1.5-3.5M10 8c0-1.5 1.5-2 1.5-3.5"
        />
      </svg>
    ),
  },
  {
    href: "/vouchers",
    label: "Vouchers",
    icon: (
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.75"
        className="h-5 w-5"
      >
        <path
          strokeLinecap="round"
          strokeLinejoin="round"
          d="M4 7a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v3a2 2 0 0 0 0 4v3a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-3a2 2 0 0 0 0-4V7Zm6-2v14"
        />
      </svg>
    ),
  },
];

/**
 * Fixed mobile bottom navigation bar with the four primary concierge tabs.
 */
export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav
      aria-label="Navegação principal mobile"
      className="md:hidden fixed bottom-0 inset-x-0 z-50 border-t border-border-delicate bg-canvas-cream/95 backdrop-blur-md shadow-[0_-4px_24px_rgba(42,0,6,0.05)]"
    >
      <div className="flex h-16 items-center justify-around px-2">
        {NAV_ITEMS.map((item) => {
          const isActive =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          const textClass = isActive
            ? "text-primary-container font-semibold"
            : "text-on-surface-variant hover:text-on-surface";

          return (
            <Link
              key={item.href}
              href={item.href}
              aria-current={isActive ? "page" : undefined}
              className={`flex flex-1 min-h-[44px] flex-col items-center justify-center gap-0.5 py-1 transition-colors ${textClass}`}
            >
              {item.icon}
              <span className="font-sans text-[11px] leading-4 tracking-[0.02em]">
                {item.label}
              </span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
