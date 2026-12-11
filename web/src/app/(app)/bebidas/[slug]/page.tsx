import { Suspense } from "react";
import { BeverageDetailClient } from "@/components/beverages/BeverageDetailClient";

async function BeverageDetailLoader({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return <BeverageDetailClient slug={slug} />;
}

/**
 * Dynamic sensory tasting sheet route for an individual beverage (/bebidas/[slug]).
 */
export default function BebidaDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="flex flex-col gap-5 animate-pulse">
          <div className="h-5 w-40 rounded bg-surface-cream-hover" />
          <div className="h-44 w-full rounded-[1rem] bg-surface-cream-hover" />
        </div>
      }
    >
      <BeverageDetailLoader params={params} />
    </Suspense>
  );
}
