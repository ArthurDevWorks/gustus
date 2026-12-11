import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/ui/BrandLogo";

/**
 * Authentication layout group intentionally omitting the mobile BottomNav.
 */
export default function AuthGroupLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-canvas-cream px-5 py-10 text-on-surface">
      <div className="mb-6 flex justify-center">
        <Link href="/" aria-label="Gustus — Voltar ao início">
          <BrandLogo variant="horizontal-light" size="lg" priority />
        </Link>
      </div>
      <main className="w-full max-w-[440px]">{children}</main>
    </div>
  );
}
