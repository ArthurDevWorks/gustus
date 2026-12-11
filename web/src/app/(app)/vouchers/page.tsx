import { Card } from "@/components/ui/Card";

/**
 * Structural placeholder page for the Experiences Wallet, Vouchers, and Signed Collections.
 */
export default function VouchersPage() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
          Carteira de Experiências
        </span>
        <h1 className="font-serif text-[28px] md:text-[36px] font-medium leading-9 md:leading-[44px] text-primary">
          Vouchers &amp; Coleções
        </h1>
        <p className="font-sans text-[15px] leading-6 text-on-surface-variant">
          Seus vouchers ativos com QR Code offline e roteiros assinados por
          curadores de Brasília.
        </p>
      </header>

      <Card>
        <p className="font-sans text-[14px] leading-6 text-on-surface-variant">
          O resgate de cortesias com validação de CPF sob demanda e cache offline
          de QR Code serão entregues na Release 5.
        </p>
      </Card>
    </div>
  );
}
