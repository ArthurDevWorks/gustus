"use client";

import { useCallback, useMemo, useSyncExternalStore } from "react";
import type { ShoppingChecklistAisle } from "@/lib/api/types";
import {
  buildShoppingItemKey,
  buildWhatsAppShoppingUrl,
} from "@/lib/dossier/whatsappExport";
import { Card } from "@/components/ui/Card";

export interface ShoppingChecklistProps {
  dossierId: string;
  dossierTitle: string;
  aisles: ShoppingChecklistAisle[];
}

const CHECKLIST_EVENT = "gustus-checklist-update";

function getStorageKey(dossierId: string): string {
  return `gustus_shopping_checklist_${dossierId}`;
}

function subscribeChecklist(callback: () => void): () => void {
  if (typeof window === "undefined") {
    return () => {};
  }

  window.addEventListener("storage", callback);
  window.addEventListener(CHECKLIST_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(CHECKLIST_EVENT, callback);
  };
}

function getServerSnapshot(): string {
  return "{}";
}

function parseCheckedMap(rawJson: string): Record<string, boolean> {
  try {
    const parsed = JSON.parse(rawJson) as unknown;
    if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
      return parsed as Record<string, boolean>;
    }
  } catch {
    return {};
  }

  return {};
}

/**
 * Interactive aisle-grouped shopping checklist with per-dossier localStorage persistence and WhatsApp export.
 */
export function ShoppingChecklist({
  dossierId,
  dossierTitle,
  aisles,
}: ShoppingChecklistProps) {
  const getClientSnapshot = useCallback((): string => {
    if (typeof window === "undefined") {
      return "{}";
    }

    return window.localStorage.getItem(getStorageKey(dossierId)) ?? "{}";
  }, [dossierId]);

  const rawMap = useSyncExternalStore(
    subscribeChecklist,
    getClientSnapshot,
    getServerSnapshot,
  );

  const checkedMap = useMemo(() => parseCheckedMap(rawMap), [rawMap]);

  const { totalCount, checkedCount } = useMemo(() => {
    let total = 0;
    let checked = 0;

    aisles.forEach((aisleBlock, aisleIndex) => {
      aisleBlock.items.forEach((_, itemIndex) => {
        total += 1;
        if (checkedMap[buildShoppingItemKey(aisleIndex, itemIndex)]) {
          checked += 1;
        }
      });
    });

    return { totalCount: total, checkedCount: checked };
  }, [aisles, checkedMap]);

  const handleToggleItem = (key: string) => {
    const next = {
      ...checkedMap,
      [key]: !checkedMap[key],
    };

    if (typeof window !== "undefined") {
      window.localStorage.setItem(
        getStorageKey(dossierId),
        JSON.stringify(next),
      );
      window.dispatchEvent(new Event(CHECKLIST_EVENT));
    }
  };

  const whatsappUrl = useMemo(
    () => buildWhatsAppShoppingUrl(dossierTitle, aisles, checkedMap),
    [dossierTitle, aisles, checkedMap],
  );

  return (
    <Card className="flex flex-col gap-5 rounded-[1rem]">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
            Sem Esquecimentos
          </span>
          <h2 className="font-serif text-[22px] font-medium text-primary">
            Lista de Compras Prática
          </h2>
        </div>

        <span className="rounded-full bg-wine-soft-tint px-3 py-1 font-sans text-[12px] font-semibold text-primary-container">
          {checkedCount} de {totalCount} comprados
        </span>
      </div>

      <p className="font-sans text-[14px] leading-6 text-on-surface-variant">
        Itens organizados por gôndola para agilizar sua passagem pelo mercado ou
        empório.
      </p>

      <div className="flex flex-col gap-5">
        {aisles.map((aisleBlock, aisleIndex) => (
          <div key={aisleBlock.aisle} className="flex flex-col gap-2">
            <h3 className="font-sans text-[14px] font-semibold text-primary-container">
              {aisleIndex + 1}. {aisleBlock.aisle}
            </h3>

            <div className="flex flex-col gap-1.5">
              {aisleBlock.items.map((item, itemIndex) => {
                const key = buildShoppingItemKey(aisleIndex, itemIndex);
                const isChecked = Boolean(checkedMap[key]);

                return (
                  <label
                    key={key}
                    className="flex cursor-pointer items-center gap-3 rounded-[0.5rem] border border-border-delicate bg-canvas-cream px-3 py-2.5 transition-colors hover:bg-surface-cream-hover"
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => handleToggleItem(key)}
                      className="h-4 w-4 shrink-0 rounded-[4px] border-secondary-accent text-secondary-accent accent-secondary-accent cursor-pointer"
                    />
                    <div className="flex min-w-0 flex-1 items-center justify-between gap-3">
                      <span
                        className={`font-sans text-[14px] leading-5 text-on-surface ${
                          isChecked ? "line-through opacity-50" : ""
                        }`}
                      >
                        {item.name}
                      </span>
                      <span className="shrink-0 font-sans text-[12px] font-semibold text-on-surface-variant">
                        {item.qty}
                      </span>
                    </div>
                  </label>
                );
              })}
            </div>
          </div>
        ))}
      </div>

      <a
        href={whatsappUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-[0.5rem] bg-secondary px-5 py-3 font-sans text-[15px] font-semibold text-white shadow-level-1 transition-all hover:bg-secondary/90 active:scale-[0.98]"
      >
        <span>Enviar Lista no WhatsApp</span>
      </a>
    </Card>
  );
}
