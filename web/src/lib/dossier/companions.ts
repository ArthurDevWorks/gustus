import type { Dossier, DossierCompanionSummary } from "@/lib/api/types";

/**
 * Resolve the list of companion summaries attached to a dossier (0, 1, or many).
 */
export function resolveDossierCompanions(
  dossier: Pick<Dossier, "companion" | "companions">,
): DossierCompanionSummary[] {
  if (dossier.companions && dossier.companions.length > 0) {
    return dossier.companions;
  }

  if (dossier.companion) {
    return [dossier.companion];
  }

  return [];
}

/**
 * Resolve companion IDs for dossier regeneration requests.
 */
export function resolveDossierCompanionIds(
  dossier: Pick<Dossier, "companion_id" | "companion_ids" | "companions"> | null,
): string[] {
  if (!dossier) {
    return [];
  }

  if (dossier.companion_ids && dossier.companion_ids.length > 0) {
    return dossier.companion_ids;
  }

  if (dossier.companions && dossier.companions.length > 0) {
    return dossier.companions.map((item) => item.id);
  }

  return dossier.companion_id ? [dossier.companion_id] : [];
}

/**
 * Format a human-readable Portuguese label describing the guest configuration.
 */
export function formatDossierAudienceLabel(
  dossier: Pick<Dossier, "companion" | "companions" | "experience_type">,
): string {
  const list = resolveDossierCompanions(dossier);

  if (list.length === 0) {
    return "Experiência Individual";
  }

  if (list.length === 1) {
    const [single] = list;
    return single.relationship_label
      ? `Para ${single.name} (${single.relationship_label})`
      : `Para ${single.name}`;
  }

  const names = list.map((item) => item.name);
  const last = names.pop();

  return `Para ${names.join(", ")} e ${last}`;
}
