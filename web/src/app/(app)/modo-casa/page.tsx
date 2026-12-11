import { Card } from "@/components/ui/Card";

/**
 * Structural placeholder page for Modo Casa three-course home experience dossiers.
 */
export default function ModoCasaPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
          Experiência Autoral • Em Casa
        </span>
        <h1 className="font-serif text-[28px] md:text-[36px] font-medium leading-9 md:leading-[44px] text-primary">
          Modo Casa
        </h1>
        <p className="font-sans text-[15px] leading-6 text-on-surface-variant">
          Menu em 3 tempos, harmonização sensorial de bebidas, atmosfera sonora
          e checklist inteligente de compras.
        </p>
      </header>

      <Card>
        <p className="font-sans text-[14px] leading-6 text-on-surface-variant">
          O motor híbrido de geração de dossiê em casa e a lista interativa de
          compras serão integrados na Release 3.
        </p>
      </Card>
    </div>
  );
}
