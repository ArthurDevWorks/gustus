import type { Metadata } from "next";
import { GustusLandingPage } from "@/components/landing/GustusLandingPage";

export const metadata: Metadata = {
  title: {
    absolute: "Gustus | Concierge Gastronômico & Curadoria a Dois no DF",
  },
  description:
    "Descubra o Dossiê da Noite do Gustus: roteiros curados nos melhores restaurantes de Brasília com cortesias exclusivas, ou menus autorais em casa com harmonização e playlist.",
};

/**
 * Public marketing landing page served at the root route without the app shell or BottomNav.
 */
export default function LandingPage() {
  return <GustusLandingPage />;
}
