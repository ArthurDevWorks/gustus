"use client";

import Link from "next/link";
import { useState } from "react";
import { useAuth } from "@/context/AuthContext";

/**
 * Displays the authenticated user session or sign-in links inside the AppShell header.
 */
export function HeaderAuthStatus() {
  const { user, isLoading, logout } = useAuth();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  if (isLoading) {
    return (
      <div
        aria-hidden="true"
        className="h-8 w-20 rounded-full bg-wine-soft-tint/70 animate-pulse"
      />
    );
  }

  if (user) {
    const firstName = user.name.trim().split(/\s+/)[0] || user.name;
    const cityLabel = user.city
      ? `${user.city.name} • ${user.city.state_uf}`
      : "Distrito Federal";

    const handleLogout = async () => {
      setIsLoggingOut(true);

      try {
        await logout();
      } finally {
        setIsLoggingOut(false);
      }
    };

    return (
      <div className="flex items-center gap-2.5">
        <div className="hidden sm:flex flex-col items-end leading-tight">
          <span className="font-sans text-[12px] font-semibold text-primary">
            Olá, {firstName}
          </span>
          <span className="font-sans text-[10px] font-medium text-secondary">
            {cityLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={() => void handleLogout()}
          disabled={isLoggingOut}
          className="inline-flex items-center rounded-full border border-border-delicate bg-surface-card px-3.5 py-1.5 font-sans text-[12px] font-semibold text-primary-container transition-colors hover:bg-wine-soft-tint disabled:opacity-60 cursor-pointer"
        >
          {isLoggingOut ? "Saindo..." : "Sair"}
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <Link
        href="/login"
        className="inline-flex items-center rounded-full bg-wine-soft-tint px-3.5 py-1.5 font-sans text-[12px] font-semibold text-primary-container transition-colors hover:bg-surface-cream-hover"
      >
        Entrar
      </Link>
      <Link
        href="/cadastro"
        className="hidden sm:inline-flex items-center rounded-full bg-primary-container px-3.5 py-1.5 font-sans text-[12px] font-semibold text-white transition-colors hover:bg-primary"
      >
        Criar conta
      </Link>
    </div>
  );
}
