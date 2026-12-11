import { Card } from "@/components/ui/Card";
import { Chip } from "@/components/ui/Chip";

/**
 * Structural placeholder page for the Sensory Beverage & Tasting Guide.
 */
export default function BebidasPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
          Apreciação Sensorial
        </span>
        <h1 className="font-serif text-[28px] md:text-[36px] font-medium leading-9 md:leading-[44px] text-primary">
          Guia de Bebidas &amp; Degustação
        </h1>
        <p className="font-sans text-[15px] leading-6 text-on-surface-variant">
          Explore notas visuais, aromas, paladar, taça ideal e ritual de
          serviço para vinhos, whiskies, espumantes e drinks.
        </p>
      </header>

      <div className="flex flex-wrap gap-2">
        <Chip active showAccentDot>
          Todas
        </Chip>
        <Chip>Vinhos</Chip>
        <Chip>Whiskies</Chip>
        <Chip>Espumantes</Chip>
        <Chip>Drinks Autorais</Chip>
        <Chip>Zero Álcool</Chip>
      </div>

      <Card>
        <p className="font-sans text-[14px] leading-6 text-on-surface-variant">
          O catálogo conectado à API e as fichas detalhadas de degustação serão
          conectados na Release 3.
        </p>
      </Card>
    </div>
  );
}
