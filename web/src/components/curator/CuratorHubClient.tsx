"use client";

import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState, useSyncExternalStore } from "react";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api/client";
import { listCompanions } from "@/lib/api/companions";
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
    snippet: "Celebração especial a dois",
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
  const [selectedCompanionId, setSelectedCompanionId] = useState<string | null>(
    null,
  );
  const [isLoadingCompanions, setIsLoadingCompanions] = useState(false);
  const [companionsError, setCompanionsError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingCompanion, setEditingCompanion] =
    useState<CompanionProfile | null>(null);
  const [nightNotes, setNightNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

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
        setSelectedCompanionId((current) => {
          if (current && items.some((item) => item.id === current)) {
            return current;
          }

          return items[0]?.id ?? null;
        });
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
  const activeSelectedCompanionId = user ? selectedCompanionId : null;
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

  const selectedCompanion = useMemo(
    () =>
      activeCompanions.find((item) => item.id === activeSelectedCompanionId) ??
      null,
    [activeCompanions, activeSelectedCompanionId],
  );

  const selectedFormatLabel = useMemo(() => {
    return (
      FORMAT_OPTIONS.find((item) => item.value === selectedMode)?.shortLabel ??
      "Sair de Casa"
    );
  }, [selectedMode]);

  const summaryText = useMemo(() => {
    const companionLabel = selectedCompanion?.name ?? "Para a noite";

    return `${companionLabel} • ${selectedFormatLabel}`;
  }, [selectedCompanion, selectedFormatLabel]);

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

    setSelectedCompanionId(saved.id);
    setModalOpen(false);
    setEditingCompanion(null);
  };

  const handleCompanionDeleted = (deletedId: string) => {
    setCompanions((current) => {
      const remaining = current.filter((item) => item.id !== deletedId);

      setSelectedCompanionId((selected) =>
        selected === deletedId ? (remaining[0]?.id ?? null) : selected,
      );

      return remaining;
    });

    setModalOpen(false);
    setEditingCompanion(null);
  };

  const handleSubmitCuration = () => {
    setIsSubmitting(true);

    const draft = {
      mode: selectedMode,
      companionId: selectedCompanion?.id ?? null,
      companionName: selectedCompanion?.name ?? null,
      occasionContext: nightNotes.trim(),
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
          O que o seu paladar e o coração pedem para esta noite a dois?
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
        selectedCompanionId={activeSelectedCompanionId}
        errorMessage={activeCompanionsError}
        onSelectCompanion={setSelectedCompanionId}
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
        <div className="mx-auto max-w-md md:max-w-none">
          <button
            type="button"
            onClick={handleSubmitCuration}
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
