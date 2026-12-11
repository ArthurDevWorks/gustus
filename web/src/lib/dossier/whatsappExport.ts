import type { ShoppingChecklistAisle } from "@/lib/api/types";

/**
 * Build a stable lookup key for a shopping checklist item inside an aisle.
 */
export function buildShoppingItemKey(
  aisleIndex: number,
  itemIndex: number,
): string {
  return `${aisleIndex}:${itemIndex}`;
}

/**
 * Format unchecked grocery items grouped by aisle into a shareable WhatsApp deep link.
 */
export function buildWhatsAppShoppingUrl(
  dossierTitle: string,
  aisles: ShoppingChecklistAisle[],
  checkedMap: Record<string, boolean>,
): string {
  const sections: string[] = [];

  aisles.forEach((aisleBlock, aisleIndex) => {
    const pendingLines = aisleBlock.items
      .map((item, itemIndex) => ({
        item,
        key: buildShoppingItemKey(aisleIndex, itemIndex),
      }))
      .filter(({ key }) => !checkedMap[key])
      .map(({ item }) => `• ${item.qty} — ${item.name}`);

    if (pendingLines.length > 0) {
      sections.push(`*${aisleBlock.aisle}:*\n${pendingLines.join("\n")}`);
    }
  });

  const bodyText =
    sections.length > 0
      ? sections.join("\n\n")
      : "Todos os itens desta lista já estão separados!";

  const message = `*Dossiê Curado — Modo Casa*\n*${dossierTitle}*\n\n${bodyText}`;

  return `https://wa.me/?text=${encodeURIComponent(message)}`;
}
