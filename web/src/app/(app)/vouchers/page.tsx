import { Suspense } from "react";
import { VouchersWalletClient } from "@/components/vouchers/VouchersWalletClient";

/**
 * Experiences Wallet route (/vouchers) displaying QR tickets, offline cache, and Signed Collections.
 */
export default function VouchersPage() {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6 animate-pulse">
          <div className="h-8 w-56 rounded bg-surface-cream-hover" />
          <div className="h-80 w-full rounded-[1rem] bg-surface-cream-hover" />
        </div>
      }
    >
      <VouchersWalletClient />
    </Suspense>
  );
}
