"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { CURATOR_DRAFT_STORAGE_KEY } from "@/components/curator/CuratorHubClient";
import { OutingDossierView } from "@/components/dossier/OutingDossierView";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api/client";
import {
  createDossier,
  listDossiers,
  listRegions,
} from "@/lib/api/dossiers";
import type { Dossier, RegionItem } from "@/lib/api/types";
import { resolveDossierCompanionIds } from "@/lib/dossier/companions";

interface CuratorDraft {
  mode?: string;
  companionId?: string | null;
  companionIds?: string[];
  occasionContext?: string;
}

function consumeOutingDraft(): CuratorDraft | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.sessionStorage.getItem(CURATOR_DRAFT_STORAGE_KEY);
  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as CuratorDraft;
    if (parsed.mode === "out" || parsed.mode === "both") {
      window.sessionStorage.removeItem(CURATOR_DRAFT_STORAGE_KEY);
      return parsed;
    }
  } catch {
    window.sessionStorage.removeItem(CURATOR_DRAFT_STORAGE_KEY);
  }

  return null;
}

/**
 * Interactive Modo Sair dossier route consuming Curator Hub drafts and dynamic DF regions.
 */
export default function ModoSairPage() {
  const router = useRouter();
  const { user, isLoading: isLoadingAuth } = useAuth();
  const userId = user?.id ?? null;
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [regions, setRegions] = useState<RegionItem[]>([]);
  const [selectedRegionId, setSelectedRegionId] = useState<number | null>(null);
  const [isLoadingDossier, setIsLoadingDossier] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const pendingDraftRef = useRef<{
    targetMode: "out" | "both";
    promise: Promise<Dossier>;
  } | null>(null);

  useEffect(() => {
    let isActive = true;

    const loadRegions = async () => {
      try {
        const items = await listRegions();
        if (isActive) {
          setRegions(items);
        }
      } catch {
        // Regions filter stays hidden gracefully when unavailable.
      }
    };

    void loadRegions();

    return () => {
      isActive = false;
    };
  }, [userId]);

  useEffect(() => {
    if (isLoadingAuth) {
      return;
    }

    if (!userId) {
      pendingDraftRef.current = null;
      return;
    }

    let isActive = true;

    const loadOrCreate = async () => {
      setIsLoadingDossier(true);
      setErrorMessage(null);

      try {
        if (!pendingDraftRef.current) {
          const draft = consumeOutingDraft();

          if (draft) {
            const targetMode: "out" | "both" =
              draft.mode === "both" ? "both" : "out";
            const draftIds =
              draft.companionIds && draft.companionIds.length > 0
                ? draft.companionIds
                : draft.companionId
                  ? [draft.companionId]
                  : [];

            pendingDraftRef.current = {
              targetMode,
              promise: createDossier({
                mode: targetMode,
                companion_id: draftIds.length === 1 ? draftIds[0] : null,
                companion_ids: draftIds,
                occasion_context: draft.occasionContext?.trim() || null,
              }),
            };
          }
        }

        if (pendingDraftRef.current) {
          const { targetMode, promise } = pendingDraftRef.current;
          const created = await promise;

          if (isActive) {
            pendingDraftRef.current = null;

            if (targetMode === "both") {
              router.replace(`/dossie/${created.id}`);
              return;
            }

            setDossier(created);
          }

          return;
        }

        const existing = await listDossiers();
        if (!isActive) {
          return;
        }

        const latestOut = existing.find((item) => item.mode === "out") ?? null;
        setDossier(latestOut);
      } catch (error) {
        pendingDraftRef.current = null;

        if (!isActive) {
          return;
        }

        if (error instanceof ApiError) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage(
            "Não foi possível preparar a curadoria do Modo Sair no momento.",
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
  }, [userId, isLoadingAuth, router]);

  const activeDossier = user ? dossier : null;
  const activeErrorMessage = user ? errorMessage : null;

  const generateWithRegion = useCallback(
    async (regionId: number | null) => {
      setIsGenerating(true);
      setErrorMessage(null);

      try {
        const companionIds = resolveDossierCompanionIds(activeDossier);
        const created = await createDossier({
          mode: "out",
          companion_id: companionIds.length === 1 ? companionIds[0] : null,
          companion_ids: companionIds,
          occasion_context: activeDossier?.occasion_context ?? null,
          region_id: regionId,
        });

        setDossier(created);
      } catch (error) {
        if (error instanceof ApiError) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage(
            "Não foi possível atualizar a seleção de restaurantes.",
          );
        }
      } finally {
        setIsGenerating(false);
      }
    },
    [activeDossier],
  );

  const handleSelectRegion = useCallback(
    (regionId: number | null) => {
      setSelectedRegionId(regionId);

      if (user) {
        void generateWithRegion(regionId);
      }
    },
    [user, generateWithRegion],
  );

  const handleGenerateFreshDossier = useCallback(() => {
    void generateWithRegion(selectedRegionId);
  }, [generateWithRegion, selectedRegionId]);

  if (isLoadingAuth || (user && isLoadingDossier)) {
    return (
      <div className="flex flex-col gap-6 animate-pulse">
        <div className="h-6 w-48 rounded bg-surface-cream-hover" />
        <div className="h-64 w-full rounded-[1rem] bg-surface-cream-hover" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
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
            Dossiê Curado • Fora de Casa
          </span>
          <h1 className="font-serif text-[28px] font-medium leading-9 text-primary md:text-[36px] md:leading-[44px]">
            Modo Sair
          </h1>
          <p className="max-w-2xl font-sans text-[15px] leading-6 text-on-surface-variant">
            Receba recomendação #1 com justificativa personalizada, menu
            sugerido, cortesia exclusiva e links rápidos de reserva e rota nos
            parceiros selecionados.
          </p>
        </header>

        {regions.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            {regions.map((region) => (
              <span
                key={region.id}
                className="rounded-full border border-border-delicate bg-surface-card px-3 py-1 font-sans text-[12px] font-semibold text-on-surface-variant"
              >
                {region.name}
              </span>
            ))}
          </div>
        ) : null}

        <Card className="flex flex-col gap-4 rounded-[1rem] bg-wine-soft-tint/40">
          <h2 className="font-serif text-[22px] font-medium text-primary">
            Entre para desbloquear sua seleção personalizada
          </h2>
          <p className="font-sans text-[14px] leading-6 text-on-surface-variant">
            Acesse sua conta Gustus para filtrar restaurantes pelas restrições
            alimentares do seu acompanhante e ativar cortesias exclusivas.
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
          Não foi possível carregar o Modo Sair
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
            Dossiê Curado • Fora de Casa
          </span>
          <h1 className="font-serif text-[28px] font-medium leading-9 text-primary md:text-[36px] md:leading-[44px]">
            Modo Sair
          </h1>
        </header>

        {regions.length > 0 ? (
          <div className="flex flex-wrap gap-2">
            <Chip
              active={selectedRegionId === null}
              showAccentDot
              onClick={() => setSelectedRegionId(null)}
              className="py-2 px-3.5 text-[12px]"
            >
              Todas as regiões
            </Chip>
            {regions.map((region) => (
              <Chip
                key={region.id}
                active={selectedRegionId === region.id}
                showAccentDot
                onClick={() => setSelectedRegionId(region.id)}
                className="py-2 px-3.5 text-[12px]"
              >
                {region.name}
              </Chip>
            ))}
          </div>
        ) : null}

        <Card className="flex flex-col items-start gap-4 rounded-[1rem]">
          <h2 className="font-serif text-[22px] font-medium text-primary">
            Você ainda não gerou uma seleção Modo Sair
          </h2>
          <p className="font-sans text-[14px] leading-6 text-on-surface-variant">
            Gere agora o ranking #1, #2 e #3 de restaurantes parceiros ou escolha
            seu acompanhante e clima do momento no Hub do Curador.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button
              variant="primary"
              onClick={handleGenerateFreshDossier}
              disabled={isGenerating}
            >
              {isGenerating
                ? "Curando restaurantes..."
                : "Gerar Dossiê Modo Sair agora"}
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
    <OutingDossierView
      dossier={activeDossier}
      regions={regions}
      selectedRegionId={selectedRegionId}
      onSelectRegion={handleSelectRegion}
      onGenerateNew={handleGenerateFreshDossier}
      isGeneratingNew={isGenerating}
    />
  );
}
