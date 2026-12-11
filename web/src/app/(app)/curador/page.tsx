import type { Metadata } from "next";
import { CuratorHubClient } from "@/components/curator/CuratorHubClient";

export const metadata: Metadata = {
  title: "Hub do Curador",
  description:
    "Escolha o formato da noite, selecione seu acompanhante e receba um Dossiê Gastronômico sob medida.",
};

/**
 * Interactive Curator Hub page rendering the night curation wizard inside the AppShell.
 */
export default function CuratorHubPage() {
  return <CuratorHubClient />;
}
