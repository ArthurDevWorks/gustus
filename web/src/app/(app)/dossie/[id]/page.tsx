import { Suspense } from "react";
import { DossierDetailClient } from "@/components/dossier/DossierDetailClient";

async function DossierDetailLoader({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  return <DossierDetailClient id={id} />;
}

/**
 * Saved dossier route (/dossie/[id]).
 */
export default function DossierDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-6 animate-pulse">
          <div className="h-6 w-44 rounded bg-surface-cream-hover" />
          <div className="h-44 w-full rounded-[1rem] bg-surface-cream-hover" />
        </div>
      }
    >
      <DossierDetailLoader params={params} />
    </Suspense>
  );
}
