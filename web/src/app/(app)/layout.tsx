import { Suspense, type ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { BottomNav } from "@/components/layout/BottomNav";

/**
 * Authenticated application layout group including the responsive shell and mobile BottomNav.
 */
export default function AppGroupLayout({
  children,
}: Readonly<{
  children: ReactNode;
}>) {
  return (
    <>
      <AppShell>{children}</AppShell>
      <Suspense fallback={null}>
        <BottomNav />
      </Suspense>
    </>
  );
}
