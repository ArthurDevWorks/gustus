"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { ApiError } from "@/lib/api/client";
import {
  createCompanion,
  deleteCompanion,
  updateCompanion,
} from "@/lib/api/companions";
import type { CompanionPayload, CompanionProfile } from "@/lib/api/types";

const RELATIONSHIP_OPTIONS = [
  "Namorada(o)",
  "Esposa(o)",
  "Noiva(o)",
  "Amigo(a)",
];

const DIETARY_OPTIONS = [
  "Sem Glúten",
  "Sem Lactose",
  "Vegetariano",
  "Vegano",
  "Sem Frutos do Mar",
];

const DRINK_OPTIONS = [
  "Pinot Noir",
  "Whisky Single Malt",
  "Espumante Brut",
  "Drinks Autorais",
  "Sem Álcool",
];

const AMBIENCE_OPTIONS = [
  "Luz de Velas",
  "Jardim Secreto",
  "Vista para o Lago",
];

export interface CompanionModalProps {
  companion: CompanionProfile | null;
  onClose: () => void;
  onSaved: (saved: CompanionProfile) => void;
  onDeleted: (deletedId: string) => void;
}

function toggleListValue(list: string[], value: string): string[] {
  if (list.includes(value)) {
    return list.filter((item) => item !== value);
  }

  return [...list, value];
}

/**
 * Bottom sheet (mobile) and centered modal (desktop) for creating or editing a companion profile.
 */
export function CompanionModal({
  companion,
  onClose,
  onSaved,
  onDeleted,
}: CompanionModalProps) {
  const isEditing = companion !== null;

  const [name, setName] = useState(companion?.name ?? "");
  const [relationshipLabel, setRelationshipLabel] = useState(
    companion?.relationship_label ?? "Namorada(o)",
  );
  const [birthDate, setBirthDate] = useState(companion?.birth_date ?? "");
  const [anniversaryDate, setAnniversaryDate] = useState(
    companion?.anniversary_date ?? "",
  );
  const [dietaryRestrictions, setDietaryRestrictions] = useState<string[]>(
    companion?.dietary_restrictions ?? [],
  );
  const [drinkPreferences, setDrinkPreferences] = useState<string[]>(
    companion?.drink_preferences ?? [],
  );
  const [ambiencePreferences, setAmbiencePreferences] = useState<string[]>(
    companion?.ambience_preferences ?? [],
  );
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedName = name.trim();

    if (!trimmedName) {
      setErrorMessage("Informe o nome do acompanhante.");
      return;
    }

    const payload: CompanionPayload = {
      name: trimmedName,
      relationship_label: relationshipLabel.trim() || null,
      birth_date: birthDate || null,
      anniversary_date: anniversaryDate || null,
      dietary_restrictions: dietaryRestrictions,
      drink_preferences: drinkPreferences,
      ambience_preferences: ambiencePreferences,
    };

    setIsSaving(true);

    try {
      const saved = isEditing
        ? await updateCompanion(companion.id, payload)
        : await createCompanion(payload);

      onSaved(saved);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Não foi possível salvar o acompanhante.");
      }
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!companion) {
      return;
    }

    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }

    setIsDeleting(true);
    setErrorMessage(null);

    try {
      await deleteCompanion(companion.id);
      onDeleted(companion.id);
    } catch (error) {
      if (error instanceof ApiError) {
        setErrorMessage(error.message);
      } else {
        setErrorMessage("Não foi possível remover este acompanhante.");
      }
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="companion-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-on-surface/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
    >
      <div className="max-h-[90dvh] w-full overflow-y-auto rounded-t-[1rem] border border-border-delicate bg-surface-card p-6 shadow-level-3 sm:max-w-lg sm:rounded-[1rem]">
        <div className="flex items-start justify-between gap-4 pb-4">
          <div>
            <h2
              id="companion-modal-title"
              className="font-serif text-[22px] font-semibold leading-7 text-primary"
            >
              {isEditing ? "Editar Acompanhante" : "Novo Acompanhante"}
            </h2>
            <p className="mt-1 font-sans text-[13px] leading-5 text-on-surface-variant">
              Sincronize restrições alimentares, taças favoritas e clima ideal.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border-delicate bg-canvas-cream text-on-surface-variant hover:bg-wine-soft-tint cursor-pointer"
          >
            ✕
          </button>
        </div>

        <form
          onSubmit={(event) => void handleSubmit(event)}
          className="flex flex-col gap-5"
        >
          {errorMessage ? (
            <div
              role="alert"
              className="rounded-[0.5rem] border border-error/30 bg-wine-soft-tint px-3.5 py-2.5 font-sans text-[13px] text-error"
            >
              {errorMessage}
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="companion-name"
              className="font-sans text-[13px] font-semibold text-primary"
            >
              Nome completo
            </label>
            <input
              id="companion-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Ex: Mariana Dias"
              required
              className="h-12 rounded-[0.5rem] border border-border-delicate bg-surface-card px-3.5 font-sans text-[15px] text-on-surface placeholder:text-outline focus:border-primary-container focus:outline-none focus:ring-3 focus:ring-primary-container/10"
            />
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-sans text-[13px] font-semibold text-primary">
              Vínculo
            </span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {RELATIONSHIP_OPTIONS.map((label) => {
                const isActive = relationshipLabel === label;

                return (
                  <button
                    key={label}
                    type="button"
                    onClick={() => setRelationshipLabel(label)}
                    className={`rounded-[0.5rem] border px-2.5 py-2 font-sans text-[12px] font-semibold transition-colors cursor-pointer ${
                      isActive
                        ? "border-primary-container bg-wine-soft-tint text-primary-container"
                        : "border-border-delicate bg-canvas-cream text-on-surface-variant hover:bg-surface-cream-hover"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="companion-birth-date"
                className="font-sans text-[12px] font-semibold text-on-surface"
              >
                Aniversário (opcional)
              </label>
              <input
                id="companion-birth-date"
                type="date"
                value={birthDate}
                onChange={(event) => setBirthDate(event.target.value)}
                className="h-11 rounded-[0.5rem] border border-border-delicate bg-surface-card px-3 font-sans text-[14px] text-on-surface focus:border-primary-container focus:outline-none focus:ring-3 focus:ring-primary-container/10"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="companion-anniversary-date"
                className="font-sans text-[12px] font-semibold text-on-surface"
              >
                Data comemorativa (opcional)
              </label>
              <input
                id="companion-anniversary-date"
                type="date"
                value={anniversaryDate}
                onChange={(event) => setAnniversaryDate(event.target.value)}
                className="h-11 rounded-[0.5rem] border border-border-delicate bg-surface-card px-3 font-sans text-[14px] text-on-surface focus:border-primary-container focus:outline-none focus:ring-3 focus:ring-primary-container/10"
              />
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-sans text-[13px] font-semibold text-primary">
              Restrições Alimentares
            </span>
            <div className="flex flex-wrap gap-2">
              {DIETARY_OPTIONS.map((item) => (
                <Chip
                  key={item}
                  active={dietaryRestrictions.includes(item)}
                  showAccentDot
                  onClick={() =>
                    setDietaryRestrictions((current) =>
                      toggleListValue(current, item),
                    )
                  }
                  className="py-2 px-3.5 text-[12px]"
                >
                  {item}
                </Chip>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-sans text-[13px] font-semibold text-primary">
              Preferências de Bebidas
            </span>
            <div className="flex flex-wrap gap-2">
              {DRINK_OPTIONS.map((item) => (
                <Chip
                  key={item}
                  active={drinkPreferences.includes(item)}
                  showAccentDot
                  onClick={() =>
                    setDrinkPreferences((current) =>
                      toggleListValue(current, item),
                    )
                  }
                  className="py-2 px-3.5 text-[12px]"
                >
                  {item}
                </Chip>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2">
            <span className="font-sans text-[13px] font-semibold text-primary">
              Clima & Ambiente
            </span>
            <div className="flex flex-wrap gap-2">
              {AMBIENCE_OPTIONS.map((item) => (
                <Chip
                  key={item}
                  active={ambiencePreferences.includes(item)}
                  showAccentDot
                  onClick={() =>
                    setAmbiencePreferences((current) =>
                      toggleListValue(current, item),
                    )
                  }
                  className="py-2 px-3.5 text-[12px]"
                >
                  {item}
                </Chip>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2.5 pt-2">
            <Button
              type="submit"
              variant="primary"
              fullWidth
              disabled={isSaving || isDeleting}
            >
              {isSaving
                ? "Salvando perfil..."
                : isEditing
                  ? "Salvar Alterações"
                  : "Salvar e Selecionar para Esta Noite"}
            </Button>

            {isEditing ? (
              <button
                type="button"
                onClick={() => void handleDelete()}
                disabled={isSaving || isDeleting}
                className="w-full rounded-[0.5rem] border border-error/30 bg-transparent py-2.5 font-sans text-[13px] font-semibold text-error transition-colors hover:bg-wine-soft-tint disabled:opacity-50 cursor-pointer"
              >
                {isDeleting
                  ? "Removendo..."
                  : confirmDelete
                    ? "Confirmar exclusão definitiva"
                    : "Excluir acompanhante"}
              </button>
            ) : null}
          </div>
        </form>
      </div>
    </div>
  );
}
