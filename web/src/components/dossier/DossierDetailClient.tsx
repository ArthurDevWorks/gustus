"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BothComparisonView } from "@/components/dossier/BothComparisonView";
import { HomeDossierView } from "@/components/dossier/HomeDossierView";
import { OutingDossierView } from "@/components/dossier/OutingDossierView";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api/client";
import { getDossierById } from "@/lib/api/dossiers";
import type {
  BothDossierPayload,
  Dossier,
  HomeDossierPayload,
  OutingDossierPayload,
} from "@/lib/api/types";

export interface DossierDetailClientProps {
  id: string;
}

/**
 * Client loader and renderer for a saved dining dossier (/dossie/[id]).
 */
export function DossierDetailClient({ id }: DossierDetailClientProps) {
  const { user, isLoading: isLoadingAuth } = useAuth();
  const [dossier, setDossier] = useState<Dossier | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (isLoadingAuth || !user) {
      return;
    }

    let isActive = true;

    const loadDossier = async () => {
      setIsLoading(true);
      setErrorMessage(null);

      try {
        const data = await getDossierById(id);
        if (isActive) {
          setDossier(data);
        }
      } catch (error) {
        if (!isActive) {
          return;
        }

        if (error instanceof ApiError) {
          setErrorMessage(error.message);
        } else {
          setErrorMessage("Não foi possível carregar este dossiê.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void loadDossier();

    return () => {
      isActive = false;
    };
  }, [id, user, isLoadingAuth]);

  if (isLoadingAuth) {
    return (
      <div className="flex flex-col gap-6 animate-pulse">
        <div className="h-6 w-44 rounded bg-surface-cream-hover" />
        <div className="h-44 w-full rounded-[1rem] bg-surface-cream-hover" />
      </div>
    );
  }

  if (!user) {
    return (
      <Card className="flex flex-col items-start gap-4 rounded-[1rem]">
        <h1 className="font-serif text-[24px] font-medium text-primary">
          Faça login para abrir este Dossiê
        </h1>
        <p className="font-sans text-[14px] leading-6 text-on-surface-variant">
          Dossiês são experiências pessoais protegidas pela sua conta Gustus.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href="/login">
            <Button variant="primary">Entrar</Button>
          </Link>
          <Link href="/cadastro">
            <Button variant="secondary">Criar conta</Button>
          </Link>
        </div>
      </Card>
    );
  }

  if (isLoading || (dossier === null && errorMessage === null)) {
    return (
      <div className="flex flex-col gap-6 animate-pulse">
        <div className="h-6 w-44 rounded bg-surface-cream-hover" />
        <div className="h-44 w-full rounded-[1rem] bg-surface-cream-hover" />
      </div>
    );
  }

  if (errorMessage || !dossier) {
    return (
      <Card className="flex flex-col items-start gap-4 rounded-[1rem] border-error/30 bg-wine-soft-tint/40">
        <h1 className="font-serif text-[24px] font-medium text-primary">
          Dossiê indisponível
        </h1>
        <p className="font-sans text-[14px] leading-6 text-error">
          {errorMessage ?? "Não encontramos o dossiê solicitado."}
        </p>
        <Link href="/curador">
          <Button variant="secondary">Voltar ao Hub do Curador</Button>
        </Link>
      </Card>
    );
  }

  if (dossier.mode === "both") {
    const bothPayload = dossier.generated_payload as BothDossierPayload;

    return (
      <BothComparisonView
        dossierId={dossier.id}
        dossier={dossier}
        home={bothPayload.home}
        out={bothPayload.out}
      />
    );
  }

  if (dossier.mode === "out") {
    return (
      <OutingDossierView
        dossier={dossier}
        payload={dossier.generated_payload as OutingDossierPayload}
      />
    );
  }

  return (
    <HomeDossierView
      dossier={dossier}
      payload={dossier.generated_payload as HomeDossierPayload}
    />
  );
}
