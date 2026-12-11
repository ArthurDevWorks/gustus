"use client";

import { useState, type FormEvent, type KeyboardEvent } from "react";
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

const FOOD_OPTIONS = [
  "Frutos do Mar",
  "Batata Frita",
  "Chocolate",
  "Massas",
  "Carnes",
  "Japonês",
  "Hambúrguer",
  "Queijos",
  "Petiscos",
  "Doces & Sobremesas",
];

const DIETARY_OPTIONS = [
  "Sem Glúten",
  "Sem Lactose",
  "Vegetariano",
  "Vegano",
  "Sem Frutos do Mar",
];

const DRINK_OPTIONS = [
  "Vinho",
  "Whisky",
  "Cerveja",
  "Espumante",
  "Drinks",
  "Sem Álcool",
];

const AMBIENCE_OPTIONS = [
  "Calmo",
  "Romântico",
  "Animado",
  "Dança",
  "Descontraído",
  "Ao Ar Livre",
];

const MAX_FOOD_TAGS = 20;
const MAX_TAG_LENGTH = 60;
const MAX_TASTE_NOTES_LENGTH = 1000;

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

function addCustomTag(list: string[], rawValue: string): string[] {
  const cleaned = rawValue.trim().replace(/\s+/g, " ").slice(0, MAX_TAG_LENGTH);

  if (!cleaned || list.length >= MAX_FOOD_TAGS) {
    return list;
  }

  const normalizedTarget = cleaned.toLocaleLowerCase("pt-BR");
  const alreadyExists = list.some(
    (item) => item.toLocaleLowerCase("pt-BR") === normalizedTarget,
  );

  if (alreadyExists) {
    return list;
  }

  return [...list, cleaned];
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
  const [foodPreferences, setFoodPreferences] = useState<string[]>(
    companion?.food_preferences ?? [],
  );
  const [customFoodInput, setCustomFoodInput] = useState("");
  const [tasteNotes, setTasteNotes] = useState(companion?.taste_notes ?? "");
  const [dietaryRestrictions, setDietaryRestrictions] = useState<string[]>(
    companion?.dietary_restrictions ?? [],
  );
  const [drinkPreferences, setDrinkPreferences] = useState<string[]>(
    companion?.drink_preferences ?? [],
  );
  const [ambiencePreferences, setAmbiencePreferences] = useState<string[]>(
    companion?.ambience_preferences ?? [],
  );

  const availableFoodOptions = Array.from(
    new Set([
      ...FOOD_OPTIONS,
      ...(companion?.food_preferences ?? []),
      ...foodPreferences,
    ]),
  );
  const availableDrinkOptions = Array.from(
    new Set([...DRINK_OPTIONS, ...(companion?.drink_preferences ?? [])]),
  );
  const availableAmbienceOptions = Array.from(
    new Set([...AMBIENCE_OPTIONS, ...(companion?.ambience_preferences ?? [])]),
  );

  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const commitCustomFoodInput = () => {
    const parts = customFoodInput
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);

    if (parts.length === 0) {
      return;
    }

    setFoodPreferences((current) =>
      parts.reduce((acc, part) => addCustomTag(acc, part), current),
    );
    setCustomFoodInput("");
  };

  const handleCustomFoodKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "Enter" || event.key === ",") {
      event.preventDefault();
      commitCustomFoodInput();
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);

    const trimmedName = name.trim();

    if (!trimmedName) {
      setErrorMessage("Informe o nome do acompanhante.");
      return;
    }

    const pendingFoodParts = customFoodInput
      .split(",")
      .map((part) => part.trim())
      .filter(Boolean);
    const mergedFoodPreferences = pendingFoodParts.reduce(
      (acc, part) => addCustomTag(acc, part),
      foodPreferences,
    );

    const trimmedNotes = tasteNotes.trim();

    const payload: CompanionPayload = {
      name: trimmedName,
      relationship_label: relationshipLabel.trim() || null,
      birth_date: birthDate || null,
      anniversary_date: anniversaryDate || null,
      food_preferences: mergedFoodPreferences,
      taste_notes: trimmedNotes || null,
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
      <div className="flex max-h-[90dvh] w-full flex-col overflow-hidden rounded-t-[1rem] border border-border-delicate bg-surface-card shadow-level-3 sm:max-w-xl sm:rounded-[1rem]">
        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-border-delicate/70 px-6 pt-5 pb-4">
          <div>
            <h2
              id="companion-modal-title"
              className="font-serif text-[22px] font-semibold leading-7 text-primary"
            >
              {isEditing ? "Editar Acompanhante" : "Novo Acompanhante"}
            </h2>
            <p className="mt-1 font-sans text-[13px] leading-5 text-on-surface-variant">
              Conte o que a pessoa ama comer, beber e curtir para receber
              sugestões sob medida.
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
          className="flex min-h-0 flex-1 flex-col"
        >
          <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-6 py-5">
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
                placeholder="Ex: Bianca Matos"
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

            <div className="flex flex-col gap-2.5 border-t border-border-delicate/60 pt-4">
              <div>
                <span className="font-sans text-[13px] font-semibold text-primary">
                  O que ama comer
                </span>
                <p className="mt-0.5 font-sans text-[12px] text-on-surface-variant">
                  Selecione favoritos ou adicione pratos e ingredientes
                  específicos.
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {availableFoodOptions.map((item) => (
                  <Chip
                    key={item}
                    active={foodPreferences.includes(item)}
                    showAccentDot
                    onClick={() =>
                      setFoodPreferences((current) =>
                        toggleListValue(current, item),
                      )
                    }
                    className="py-2 px-3.5 text-[12px]"
                  >
                    {item}
                  </Chip>
                ))}
              </div>

              <div className="flex gap-2">
                <input
                  id="companion-custom-food"
                  type="text"
                  value={customFoodInput}
                  onChange={(event) => setCustomFoodInput(event.target.value)}
                  onKeyDown={handleCustomFoodKeyDown}
                  maxLength={MAX_TAG_LENGTH}
                  placeholder="Adicionar outro gosto (ex: Camarão, pizza, petit gâteau)"
                  aria-label="Adicionar outro gosto alimentar"
                  disabled={foodPreferences.length >= MAX_FOOD_TAGS}
                  className="h-10 min-w-0 flex-1 rounded-[0.5rem] border border-border-delicate bg-canvas-cream px-3 font-sans text-[13px] text-on-surface placeholder:text-outline focus:border-primary-container focus:bg-surface-card focus:outline-none focus:ring-3 focus:ring-primary-container/10 disabled:opacity-50"
                />
                <button
                  type="button"
                  onClick={commitCustomFoodInput}
                  disabled={
                    !customFoodInput.trim() ||
                    foodPreferences.length >= MAX_FOOD_TAGS
                  }
                  className="shrink-0 rounded-[0.5rem] border border-secondary-accent bg-surface-card px-3.5 font-sans text-[12px] font-semibold text-secondary transition-colors hover:bg-wine-soft-tint disabled:opacity-40 cursor-pointer"
                >
                  + Adicionar
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-baseline justify-between gap-2">
                <label
                  htmlFor="companion-taste-notes"
                  className="font-sans text-[13px] font-semibold text-primary"
                >
                  Conte mais sobre os gostos (opcional)
                </label>
                {tasteNotes.length > 0 ? (
                  <span className="font-sans text-[11px] text-outline">
                    {tasteNotes.length}/{MAX_TASTE_NOTES_LENGTH}
                  </span>
                ) : null}
              </div>
              <textarea
                id="companion-taste-notes"
                rows={3}
                value={tasteNotes}
                onChange={(event) => setTasteNotes(event.target.value)}
                maxLength={MAX_TASTE_NOTES_LENGTH}
                placeholder="Ex: Ama batata frita bem crocante, frutos do mar e sobremesas com chocolate. Não curte pimenta muito forte e adora lugares aconchegantes..."
                className="w-full resize-none rounded-[0.5rem] border border-border-delicate bg-surface-card px-3.5 py-2.5 font-sans text-[14px] leading-5 text-on-surface placeholder:text-outline focus:border-primary-container focus:outline-none focus:ring-3 focus:ring-primary-container/10"
              />
            </div>

            <div className="flex flex-col gap-2 border-t border-border-delicate/60 pt-4">
              <span className="font-sans text-[13px] font-semibold text-primary">
                Preferências de Bebidas
              </span>
              <div className="flex flex-wrap gap-2">
                {availableDrinkOptions.map((item) => (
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
                {availableAmbienceOptions.map((item) => (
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

            <div className="flex flex-col gap-2 border-t border-border-delicate/60 pt-4">
              <div>
                <span className="font-sans text-[13px] font-semibold text-primary">
                  Restrições Alimentares
                </span>
                <p className="mt-0.5 font-sans text-[12px] text-on-surface-variant">
                  Marque apenas se houver alergia ou restrição.
                </p>
              </div>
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
          </div>

          <div className="flex shrink-0 flex-col gap-2.5 border-t border-border-delicate/70 bg-surface-card px-6 py-4">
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
                  : "Salvar e Selecionar"}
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
