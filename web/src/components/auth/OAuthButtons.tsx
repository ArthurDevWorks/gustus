"use client";

import { useState } from "react";
import { requestOAuthRedirect } from "@/lib/api/auth";
import { ApiError } from "@/lib/api/client";
import type { OAuthProvider } from "@/lib/api/types";

export interface OAuthButtonsProps {
  mode: "login" | "register";
}

/**
 * Renders Google and Apple OAuth action buttons with graceful 501 fallback notice.
 */
export function OAuthButtons({ mode }: OAuthButtonsProps) {
  const [activeProvider, setActiveProvider] = useState<OAuthProvider | null>(
    null,
  );
  const [notice, setNotice] = useState<string | null>(null);

  const actionVerb = mode === "login" ? "Entrar com" : "Continuar com";

  const handleOAuthClick = async (provider: OAuthProvider) => {
    setActiveProvider(provider);
    setNotice(null);

    try {
      const response = await requestOAuthRedirect(provider);
      window.location.assign(response.authorization_url);
    } catch (error) {
      if (error instanceof ApiError && error.status === 501) {
        setNotice(error.message);
        return;
      }

      setNotice(
        "Login social indisponível no momento. Utilize e-mail e senha para acessar.",
      );
    } finally {
      setActiveProvider(null);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <button
          type="button"
          onClick={() => void handleOAuthClick("google")}
          disabled={activeProvider !== null}
          className="flex h-12 items-center justify-center gap-2.5 rounded-[0.5rem] border border-border-delicate bg-surface-card px-4 font-sans text-[14px] font-semibold text-on-surface shadow-level-1 transition-colors hover:bg-surface-cream-hover active:scale-[0.99] disabled:opacity-60 cursor-pointer"
        >
          <svg
            aria-hidden="true"
            className="h-4 w-4 shrink-0"
            viewBox="0 0 24 24"
          >
            <path
              d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
              fill="#4285F4"
            />
            <path
              d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
              fill="#34A853"
            />
            <path
              d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
              fill="#FBBC05"
            />
            <path
              d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
              fill="#EA4335"
            />
          </svg>
          <span>
            {activeProvider === "google" ? "Conectando..." : `${actionVerb} Google`}
          </span>
        </button>

        <button
          type="button"
          onClick={() => void handleOAuthClick("apple")}
          disabled={activeProvider !== null}
          className="flex h-12 items-center justify-center gap-2.5 rounded-[0.5rem] border border-border-delicate bg-surface-card px-4 font-sans text-[14px] font-semibold text-on-surface shadow-level-1 transition-colors hover:bg-surface-cream-hover active:scale-[0.99] disabled:opacity-60 cursor-pointer"
        >
          <svg
            aria-hidden="true"
            className="h-4 w-4 shrink-0 fill-current"
            viewBox="0 0 24 24"
          >
            <path d="M17.05 20.28c-.98.95-2.05.88-3.08.4-1.09-.5-2.08-.48-3.24 0-1.44.62-2.2.44-3.06-.4C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01ZM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25Z" />
          </svg>
          <span>
            {activeProvider === "apple" ? "Conectando..." : `${actionVerb} Apple`}
          </span>
        </button>
      </div>

      {notice ? (
        <p
          role="status"
          className="rounded-[0.5rem] border border-border-delicate bg-gold-light-tint px-3.5 py-2.5 font-sans text-[12px] leading-4 text-on-surface-variant"
        >
          {notice}
        </p>
      ) : null}
    </div>
  );
}
