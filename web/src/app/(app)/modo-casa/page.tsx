"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { CURATOR_DRAFT_STORAGE_KEY } from "@/components/curator/CuratorHubClient";
import { HomeDossierView } from "@/components/dossier/HomeDossierView";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api/client";
import { createDossier, listDossiers } from "@/lib/api/dossiers";
import type { Dossier } from "@/lib/api/types";
import { resolveDossierCompanionIds } from "@/lib/dossier/companions";

interface CuratorDraft {
  mode?: string;
  companionId?: string | null;
  companionIds?: string[];
  occasionContext?: string;
}

function consumeHomeDraft(): CuratorDraft | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.sessionStorage.getItem(CURATOR_DRAFT_STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as CuratorDraft;
    if (parsed.mode === "home") {
      window.sessionStorage.removeItem(CURATOR_DRAFT_STORAGE_KEY);
      return parsed;
    }
  } catch {
    window.sessionStorage.removeItem(CURATOR_DRAFT_STORAGE_KEY);
  }

  return null;
}

/**
 * Interactive Modo Casa dossier route consuming Curator Hub drafts or displaying the latest home dossier.
 */
export default function ModoCasaPage() {
  const { user, isLoading: isLoadingAuth } = useAuth();
  const userId = user?.id ?? null;
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [isLoadingDossier, setIsLoadingDossier] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const pendingDraftPromiseRef = useRef<Promise<Dossier> | null>(null);

  useEffect(() => {
    if (isLoadingAuth) {
      return;
    }

    if (!userId) {
      pendingDraftPromiseRef.current = null;
      return;
    }

    let isActive = true;

    const loadOrCreate = async () => {
      setIsLoadingDossier(true);
      setErrorMessage(null);

      try {
        if (!pendingDraftPromiseRef.current) {
          const draft = consumeHomeDraft();

          if (draft) {
            const draftIds =
              draft.companionIds && draft.companionIds.length > 0
                ? draft.companionIds
                : draft.companionId
                  ? [draft.companionId]
                  : [];

            pendingDraftPromiseRef.current = createDossier({
              mode: "home",
              companion_id: draftIds.length === 1 ? draftIds[0] : null,
              companion_ids: draftIds,
              occasion_context: draft.occasionContext?.trim() || null,
            });
          }
        }

        if (pendingDraftPromiseRef.current) {
          const created = await pendingDraftPromiseRef.current;

          if (isActive) {
            pendingDraftPromiseRef.current = null;
            setDossier(created);
          }

          return;
        }

        const existing = await listDossiers();
        if (!isActive) {
          return;
        }

        const latestHome =
          existing.find((item) => item.mode === "home") ?? null;
        setDossier(latestHome);
      } catch (error) {
        pendingDraftPromiseRef.current = null;

        if (!isActive) {
          return;
        }

        if (error instanceof ApiError) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage(
            "Não foi possível preparar o Dossiê Modo Casa no momento.",
          );
        }
      } finally {
        if (isActive) {
          setIsLoadingDossier(false);
        }
      }
    };

    void loadOrCreate();

    return () => {
      isActive = false;
    };
  }, [userId, isLoadingAuth]);

  const activeDossier = user ? dossier : null;
  const activeErrorMessage = user ? errorMessage : null;

  const handleGenerateFreshDossier = useCallback(async () => {
    setIsGenerating(true);
    setErrorMessage(null);

    try {
      const companionIds = resolveDossierCompanionIds(activeDossier);
      const created = await createDossier({
        mode: "home",
        companion_id: companionIds.length === 1 ? companionIds[0] : null,
        companion_ids: companionIds,
        occasion_context: activeDossier?.occasion_context ?? null,
      });
      setDossier(created);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Não foi possível gerar um novo dossiê em casa.");
      }
    } finally {
      setIsGenerating(false);
    }
  }, [activeDossier]);

  if (isLoadingAuth || (user && isLoadingDossier)) {
    return (
      <div className="flex flex-col gap-6 animate-pulse">
        <div className="h-6 w-48 rounded bg-surface-cream-hover" />
        <div className="h-44 w-full rounded-[1rem] bg-surface-cream-hover" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="h-36 rounded-[1rem] bg-surface-cream-hover" />
          <div className="h-36 rounded-[1rem] bg-surface-cream-hover" />
          <div className="h-36 rounded-[1rem] bg-surface-cream-hover" />
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
            Experiência Autoral • Em Casa
          </span>
          <h1 className="font-serif text-[28px] font-medium leading-9 text-primary md:text-[36px] md:leading-[44px]">
            Dossiê Modo Casa
          </h1>
          <p className="max-w-2xl font-sans text-[15px] leading-6 text-on-surface-variant">
            Receba um menu completo em 3 tempos, passo a passo detalhado,
            harmonização com adegas parceiras de Brasília e lista de compras
            para enviar no WhatsApp.
          </p>
        </header>

        <Card className="flex flex-col gap-4 rounded-[1rem] bg-wine-soft-tint/40">
          <h2 className="font-serif text-[22px] font-medium text-primary">
            Entre para salvar e gerar seus Dossiês
          </h2>
          <p className="font-sans text-[14px] leading-6 text-on-surface-variant">
            Acesse sua conta Gustus para personalizar o cardápio pelas
            restrições alimentares e preferências de bebidas do seu acompanhante.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/login">
              <Button variant="primary">Entrar na conta</Button>
            </Link>
            <Link href="/cadastro">
              <Button variant="secondary">Criar conta gratuita</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  if (activeErrorMessage) {
    return (
      <Card className="flex flex-col items-start gap-4 rounded-[1rem] border-error/30 bg-wine-soft-tint/40">
        <h1 className="font-serif text-[24px] font-medium text-primary">
          Não foi possível carregar o Modo Casa
        </h1>
        <p className="font-sans text-[14px] leading-6 text-error">
          {activeErrorMessage}
        </p>
        <div className="flex flex-wrap gap-3">
          <Button
            variant="primary"
            onClick={handleGenerateFreshDossier}
            disabled={isGenerating}
          >
            Tentar gerar novamente
          </Button>
          <Link href="/curador">
            <Button variant="secondary">Voltar ao Hub do Curador</Button>
          </Link>
        </div>
      </Card>
    );
  }

  if (!activeDossier) {
    return (
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
            Experiência Autoral • Em Casa
          </span>
          <h1 className="font-serif text-[28px] font-medium leading-9 text-primary md:text-[36px] md:leading-[44px]">
            Dossiê Modo Casa
          </h1>
        </header>

        <Card className="flex flex-col items-start gap-4 rounded-[1rem]">
          <h2 className="font-serif text-[22px] font-medium text-primary">
            Você ainda não gerou um Dossiê em Casa
          </h2>
          <p className="font-sans text-[14px] leading-6 text-on-surface-variant">
            Gere uma experiência imediata agora ou escolha seu acompanhante e
            clima do momento no Hub do Curador.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="primary"
              onClick={handleGenerateFreshDossier}
              disabled={isGenerating}
            >
              {isGenerating
                ? "Preparando Dossiê..."
                : "Gerar Dossiê Modo Casa agora"}
            </Button>
            <Link href="/curador">
              <Button variant="secondary">Escolher no Hub do Curador</Button>
            </Link>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <HomeDossierView
      dossier={activeDossier}
      onGenerateNew={handleGenerateFreshDossier}
      isGeneratingNew={isGenerating}
    />
  );
}
