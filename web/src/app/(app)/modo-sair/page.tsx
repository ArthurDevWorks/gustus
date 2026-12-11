import { Card } from "@/components/ui/Card";

/**
 * Structural placeholder page for Modo Sair curated DF restaurant dossiers.
 */
export default function ModoSairPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
          Dossiê da Noite • Fora de Casa
        </span>
        <h1 className="font-serif text-[28px] md:text-[36px] font-medium leading-9 md:leading-[44px] text-primary">
          Modo Sair
        </h1>
        <p className="font-sans text-[15px] leading-6 text-on-surface-variant">
          Roteiro curado pelos restaurantes parceiros do Distrito Federal com
          cortesias exclusivas e reserva rápida.
        </p>
      </header>

      <Card>
        <p className="font-sans text-[14px] leading-6 text-on-surface-variant">
          A curadoria geográfica de restaurantes e recomendações #1, #2 e #3
          será conectada nas próximas etapas da feature.
        </p>
      </Card>
    </div>
  );
}
