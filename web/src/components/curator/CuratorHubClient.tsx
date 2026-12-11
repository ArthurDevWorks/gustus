"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api/client";
import { listCompanions } from "@/lib/api/companions";
import { createDossier } from "@/lib/api/dossiers";
import type { CompanionProfile } from "@/lib/api/types";
import { CompanionCarousel } from "./CompanionCarousel";
import { CompanionModal } from "./CompanionModal";
import {
  FORMAT_OPTIONS,
  FormatSelector,
  type CuratorMode,
} from "./FormatSelector";

export const CURATOR_DRAFT_STORAGE_KEY = "gustus_curator_draft";

interface QuickMoodTag {
  label: string;
  snippet: string;
}

const QUICK_MOOD_TAGS: QuickMoodTag[] = [
  {
    label: "Clima calmo & descompressão",
    snippet: "Clima calmo e descompressão, sem som alto",
  },
  {
    label: "Celebração especial",
    snippet: "Celebração especial",
  },
  {
    label: "Vista para o Lago",
    snippet: "Mesa ao ar livre com vista para o Lago",
  },
  {
    label: "Carta de vinhos & single malts",
    snippet: "Foco em harmonização especial de bebidas",
  },
];

function resolveGreetingForHour(hour: number): string {
  if (hour >= 5 && hour < 12) {
    return "Bom dia";
  }

  if (hour >= 12 && hour < 18) {
    return "Boa tarde";
  }

  return "Boa noite";
}

const subscribeNoop = () => () => {};
const getClientGreeting = () => resolveGreetingForHour(new Date().getHours());
const getServerGreeting = () => "Boa noite";

/**
 * Interactive Curator Hub orchestrating format selection, companion profiles, mood notes, and dossier launch.
 */
export function CuratorHubClient() {
  const router = useRouter();
  const { user, isLoading: isLoadingAuth } = useAuth();

  const greeting = useSyncExternalStore(
    subscribeNoop,
    getClientGreeting,
    getServerGreeting,
  );
  const [selectedMode, setSelectedMode] = useState<CuratorMode>("out");
  const [companions, setCompanions] = useState<CompanionProfile[]>([]);
  const [selectedCompanionIds, setSelectedCompanionIds] = useState<string[]>(
    [],
  );
  const [isLoadingCompanions, setIsLoadingCompanions] = useState(false);
  const [companionsError, setCompanionsError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCompanion, setEditingCompanion] =
    useState<CompanionProfile | null>(null);
  const [nightNotes, setNightNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  useEffect(() => {
    let isActive = true;

    if (!user) {
      return () => {
        isActive = false;
      };
    }

    const loadCompanions = async () => {
      setIsLoadingCompanions(true);
      setCompanionsError(null);

      try {
        const items = await listCompanions();
        if (!isActive) {
          return;
        }

        setCompanions(items);
        setSelectedCompanionIds((current) =>
          current.filter((id) => items.some((item) => item.id === id)),
        );
      } catch (error) {
        if (!isActive) {
          return;
        }

        if (error instanceof ApiError) {
          setCompanionsError(error.message);
        } else {
          setCompanionsError(
            "Não foi possível carregar seus acompanhantes salvos.",
          );
        }
      } finally {
        if (isActive) {
          setIsLoadingCompanions(false);
        }
      }
    };

    void loadCompanions();

    return () => {
      isActive = false;
    };
  }, [user]);

  const activeCompanions = useMemo(
    () => (user ? companions : []),
    [user, companions],
  );
  const activeSelectedCompanionIds = useMemo(
    () => (user ? selectedCompanionIds : []),
    [user, selectedCompanionIds],
  );
  const activeCompanionsError = user ? companionsError : null;
  const activeLoadingCompanions = user ? isLoadingCompanions : false;

  const firstName = useMemo(() => {
    if (!user?.name) {
      return null;
    }

    return user.name.trim().split(/\s+/)[0] || null;
  }, [user]);

  const locationBadge = useMemo(() => {
    if (user?.city) {
      return `${user.city.name} • Curadoria ${user.city.state_uf}`;
    }

    return "Brasília • Curadoria DF";
  }, [user]);

  const selectedCompanions = useMemo(
    () =>
      activeCompanions.filter((item) =>
        activeSelectedCompanionIds.includes(item.id),
      ),
    [activeCompanions, activeSelectedCompanionIds],
  );

  const selectedFormatLabel = useMemo(() => {
    return (
      FORMAT_OPTIONS.find((item) => item.value === selectedMode)?.shortLabel ??
      "Sair de Casa"
    );
  }, [selectedMode]);

  const summaryText = useMemo(() => {
    let companionLabel = "Individual (Só você)";

    if (selectedCompanions.length === 1) {
      companionLabel = `A dois com ${selectedCompanions[0].name}`;
    } else if (selectedCompanions.length > 1) {
      companionLabel = `${selectedCompanions.map((item) => item.name).join(", ")} (${1 + selectedCompanions.length} pessoas)`;
    }

    return `${companionLabel} • ${selectedFormatLabel}`;
  }, [selectedCompanions, selectedFormatLabel]);

  const handleToggleCompanion = (companionId: string) => {
    setSelectedCompanionIds((current) =>
      current.includes(companionId)
        ? current.filter((id) => id !== companionId)
        : [...current, companionId],
    );
  };

  const handleClearCompanions = () => {
    setSelectedCompanionIds([]);
  };

  const handleAppendQuickTag = (snippet: string) => {
    setNightNotes((current) => {
      const trimmed = current.trim();
      const normalizedCurrent = trimmed.toLowerCase();
      const normalizedSnippet = snippet.toLowerCase();

      if (normalizedCurrent.includes(normalizedSnippet)) {
        return current;
      }

      return trimmed.length > 0 ? `${trimmed} • ${snippet}` : snippet;
    });
  };

  const handleOpenNewModal = () => {
    setEditingCompanion(null);
    setModalOpen(true);
  };

  const handleOpenEditModal = (companion: CompanionProfile) => {
    setEditingCompanion(companion);
    setModalOpen(true);
  };

  const handleCompanionSaved = (saved: CompanionProfile) => {
    setCompanions((current) => {
      const exists = current.some((item) => item.id === saved.id);

      if (exists) {
        return current.map((item) => (item.id === saved.id ? saved : item));
      }

      return [...current, saved];
    });

    setSelectedCompanionIds((current) =>
      current.includes(saved.id) ? current : [...current, saved.id],
    );
    setModalOpen(false);
    setEditingCompanion(null);
  };

  const handleCompanionDeleted = (deletedId: string) => {
    setCompanions((current) => current.filter((item) => item.id !== deletedId));
    setSelectedCompanionIds((current) =>
      current.filter((id) => id !== deletedId),
    );

    setModalOpen(false);
    setEditingCompanion(null);
  };

  const handleSubmitCuration = async () => {
    setIsSubmitting(true);
    setSubmitError(null);

    const trimmedNotes = nightNotes.trim();
    const selectedIds = selectedCompanions.map((item) => item.id);

    if (user !== null) {
      try {
        const created = await createDossier({
          mode: selectedMode,
          companion_id: selectedIds.length === 1 ? selectedIds[0] : null,
          companion_ids: selectedIds,
          occasion_context: trimmedNotes || null,
        });

        if (typeof window !== "undefined") {
          window.sessionStorage.removeItem(CURATOR_DRAFT_STORAGE_KEY);
        }

        router.push(`/dossie/${created.id}`);
        return;
      } catch (error) {
        if (error instanceof ApiError) {
          setSubmitError(error.message);
        } else {
          setSubmitError(
            "Não foi possível gerar seu dossiê agora. Tente novamente.",
          );
        }

        setIsSubmitting(false);
        return;
      }
    }

    const draft = {
      mode: selectedMode,
      companionId: selectedIds.length === 1 ? selectedIds[0] : null,
      companionIds: selectedIds,
      companionNames: selectedCompanions.map((item) => item.name),
      occasionContext: trimmedNotes,
      updatedAt: new Date().toISOString(),
    };

    if (typeof window !== "undefined") {
      window.sessionStorage.setItem(
        CURATOR_DRAFT_STORAGE_KEY,
        JSON.stringify(draft),
      );
    }

    const destination = selectedMode === "home" ? "/modo-casa" : "/modo-sair";
    router.push(destination);
  };

  return (
    <div className="flex min-w-0 flex-col gap-9 pb-24 md:pb-0">
      <section className="flex flex-col gap-3">
        <span className="inline-flex w-fit items-center gap-2 rounded-full bg-gold-light-tint px-3 py-1 font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
          <span
            aria-hidden="true"
            className="h-1.5 w-1.5 rounded-full bg-secondary-accent"
          />
          {locationBadge}
        </span>

        <h1 className="font-serif text-[34px] font-semibold leading-[42px] tracking-[-0.01em] text-primary md:text-[48px] md:leading-[56px] md:tracking-[-0.02em]">
          {greeting}
          {firstName ? (
            <>
              , <span className="italic font-medium">{firstName}</span>
            </>
          ) : null}
          .
        </h1>

        <p className="max-w-xl font-sans text-[15px] leading-6 text-on-surface-variant">
          O que o seu paladar pede para este momento — só você, a dois ou em grupo?
        </p>
      </section>

      <FormatSelector
        selectedMode={selectedMode}
        onSelectMode={setSelectedMode}
      />

      <CompanionCarousel
        isAuthenticated={user !== null}
        isLoadingAuth={isLoadingAuth}
        isLoadingCompanions={activeLoadingCompanions}
        companions={activeCompanions}
        selectedCompanionIds={activeSelectedCompanionIds}
        errorMessage={activeCompanionsError}
        onToggleCompanion={handleToggleCompanion}
        onClearCompanions={handleClearCompanions}
        onOpenNewModal={handleOpenNewModal}
        onOpenEditModal={handleOpenEditModal}
      />

      <section aria-labelledby="night-notes-label" className="flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <label
            id="night-notes-label"
            htmlFor="night-notes"
            className="font-serif text-[20px] font-semibold leading-7 text-primary"
          >
            Desejos ou clima para hoje?
          </label>
          <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-outline">
            Opcional
          </span>
        </div>

        <div className="rounded-[1rem] border border-border-delicate bg-surface-card p-4 shadow-level-1 focus-within:border-primary-container focus-within:ring-3 focus-within:ring-primary-container/10">
          <textarea
            id="night-notes"
            rows={3}
            value={nightNotes}
            onChange={(event) => setNightNotes(event.target.value)}
            placeholder="Ex: Semana foi intensa, queremos ambiente calmo sem som alto, comemorando pequena vitória..."
            className="w-full resize-none bg-transparent font-sans text-[15px] leading-6 text-on-surface placeholder:text-outline focus:outline-none"
          />

          <div className="mt-2 flex flex-wrap items-center gap-2 border-t border-border-delicate pt-3">
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-outline">
              Sugestões:
            </span>
            {QUICK_MOOD_TAGS.map((tag) => {
              const isIncluded = nightNotes
                .toLowerCase()
                .includes(tag.snippet.toLowerCase());

              return (
                <button
                  key={tag.label}
                  type="button"
                  onClick={() => handleAppendQuickTag(tag.snippet)}
                  className={`rounded-full border px-3 py-1 font-sans text-[12px] font-semibold transition-colors cursor-pointer ${
                    isIncluded
                      ? "border-primary-container bg-wine-soft-tint text-primary-container"
                      : "border-border-delicate bg-canvas-cream text-on-surface-variant hover:bg-wine-soft-tint hover:text-primary"
                  }`}
                >
                  {tag.label}
                </button>
              );
            })}
          </div>
        </div>
      </section>

      <div className="fixed inset-x-0 bottom-16 z-40 border-t border-border-delicate bg-canvas-cream/95 px-5 py-3 backdrop-blur-md md:static md:border-t-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
        <div className="mx-auto flex max-w-md flex-col gap-2 md:max-w-none">
          {submitError ? (
            <div
              role="alert"
              className="rounded-[0.5rem] border border-error/30 bg-wine-soft-tint px-3.5 py-2 font-sans text-[13px] text-error md:max-w-md"
            >
              {submitError}
            </div>
          ) : null}

          <button
            type="button"
            onClick={() => void handleSubmitCuration()}
            disabled={isSubmitting}
            className="group flex w-full items-center justify-between rounded-[0.5rem] bg-primary-container px-5 py-3.5 text-left text-white shadow-level-2 transition-all hover:bg-primary active:scale-[0.98] disabled:opacity-75 cursor-pointer md:max-w-md"
          >
            <div className="flex min-w-0 flex-col">
              <span className="font-sans text-[15px] font-semibold leading-5">
                {isSubmitting
                  ? "Preparando Dossiê Gastronômico..."
                  : "Buscar Experiências Sob Medida"}
              </span>
              <span
                id="action-summary-text"
                className="truncate font-sans text-[12px] text-white/80"
              >
                {summaryText}
              </span>
            </div>

            <span
              aria-hidden="true"
              className="ml-3 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/15 font-sans text-[16px] transition-transform group-hover:translate-x-1"
            >
              →
            </span>
          </button>
        </div>
      </div>

      {modalOpen ? (
        <CompanionModal
          key={editingCompanion?.id ?? "new-companion"}
          companion={editingCompanion}
          onClose={() => {
            setModalOpen(false);
            setEditingCompanion(null);
          }}
          onSaved={handleCompanionSaved}
          onDeleted={handleCompanionDeleted}
        />
      ) : null}
    </div>
  );
}
