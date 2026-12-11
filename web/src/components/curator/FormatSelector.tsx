"use client";

export type CuratorMode = "out" | "home" | "both";

export interface FormatOption {
  value: CuratorMode;
  title: string;
  shortLabel: string;
  description: string;
  badge: string;
}

export const FORMAT_OPTIONS: FormatOption[] = [
  {
    value: "out",
    title: "Sair de Casa",
    shortLabel: "Sair de Casa",
    badge: "Bistrôs & Cortesias",
    description:
      "Mesa reservada com iluminação tênue nos melhores bistrôs do Lago Sul e Asa Sul, com cortesia exclusiva Gustus.",
  },
  {
    value: "home",
    title: "Fazer em Casa",
    shortLabel: "Modo Casa",
    badge: "Menu em 3 Tempos",
    description:
      "Passo a passo sob medida para cozinhar no seu ritmo, harmonização de adegas parceiras e trilha sonora imersiva.",
  },
  {
    value: "both",
    title: "Ver Ambas as Opções",
    shortLabel: "Dossiê Duplo",
    badge: "Comparativo",
    description:
      "Apresentamos o melhor roteiro de saída lado a lado com um menu artesanal para decidir com uma taça na mão.",
  },
];

export interface FormatSelectorProps {
  selectedMode: CuratorMode;
  onSelectMode: (mode: CuratorMode) => void;
}

/**
 * Interactive selector for the evening format (Modo Sair, Modo Casa, or Both).
 */
export function FormatSelector({
  selectedMode,
  onSelectMode,
}: FormatSelectorProps) {
  return (
    <section aria-labelledby="format-selector-heading" className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-2">
        <h2
          id="format-selector-heading"
          className="font-serif text-[20px] font-semibold leading-7 text-primary"
        >
          Formato da Experiência
        </h2>
        <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-outline">
          Passo 1 de 2
        </span>
      </div>

      <div className="grid grid-cols-1 gap-3.5 md:grid-cols-3">
        {FORMAT_OPTIONS.map((option) => {
          const isSelected = selectedMode === option.value;
          const cardClasses = isSelected
            ? "bg-wine-soft-tint border-primary-container ring-2 ring-primary-container"
            : "bg-surface-card border-border-delicate hover:bg-surface-cream-hover";

          return (
            <button
              key={option.value}
              type="button"
              aria-pressed={isSelected}
              onClick={() => onSelectMode(option.value)}
              className={`group relative flex w-full flex-col justify-between gap-3 rounded-[1rem] border p-4 text-left shadow-level-1 transition-all duration-150 active:scale-[0.99] cursor-pointer ${cardClasses}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex flex-col gap-1 pr-7">
                  <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                    {option.badge}
                  </span>
                  <h3 className="font-serif text-[18px] font-semibold leading-6 text-primary">
                    {option.title}
                  </h3>
                </div>

                <span
                  aria-hidden="true"
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors ${
                    isSelected
                      ? "bg-primary-container text-white"
                      : "border border-border-delicate bg-canvas-cream text-transparent"
                  }`}
                >
                  <svg
                    viewBox="0 0 16 16"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-3.5 w-3.5"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m3.5 8 3 3 6-6"
                    />
                  </svg>
                </span>
              </div>

              <p className="font-sans text-[13px] leading-5 text-on-surface-variant">
                {option.description}
              </p>
            </button>
          );
        })}
      </div>
    </section>
  );
}
