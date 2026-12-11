"use client";

import Link from "next/link";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { ApiError } from "@/lib/api/client";
import type { RedeemVoucherResponse } from "@/lib/api/types";
import { redeemVoucher } from "@/lib/api/vouchers";
import { formatCpfMask, isValidCpf, normalizeCpf } from "@/lib/vouchers/cpf";

export interface CpfRedeemModalProps {
  benefitId: string;
  benefitTitle?: string;
  placeName?: string;
  curatorId?: string;
  onClose: () => void;
  onRedeemed: (response: RedeemVoucherResponse) => void;
}

/**
 * Level-3 modal requesting CPF once on the user's first courtesy redemption for anti-fraud binding.
 */
export function CpfRedeemModal({
  benefitId,
  benefitTitle,
  placeName,
  curatorId,
  onClose,
  onRedeemed,
}: CpfRedeemModalProps) {
  const [cpfInput, setCpfInput] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isConflict, setIsConflict] = useState(false);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setErrorMessage(null);
    setIsConflict(false);

    if (!isValidCpf(cpfInput)) {
      setErrorMessage(
        "Informe um CPF válido com 11 dígitos antes de emitir seu voucher.",
      );
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await redeemVoucher({
        benefit_id: benefitId,
        cpf: normalizeCpf(cpfInput),
        curator_id: curatorId,
      });

      onRedeemed(response);
    } catch (error) {
      if (error instanceof ApiError) {
        if (error.status === 409) {
          setIsConflict(true);
        }

        const fieldMessage =
          error.errors?.cpf?.[0] ?? error.errors?.benefit_id?.[0];
        setErrorMessage(fieldMessage || error.message);
      } else {
        setErrorMessage(
          "Não foi possível validar seu CPF no momento. Tente novamente.",
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="cpf-redeem-modal-title"
      className="fixed inset-0 z-50 flex items-end justify-center bg-on-surface/60 p-0 backdrop-blur-[8px] sm:items-center sm:p-4"
    >
      <div className="max-h-[90dvh] w-full overflow-y-auto rounded-t-[1rem] border border-border-delicate bg-surface-card p-6 shadow-level-3 sm:max-w-md sm:rounded-[1rem]">
        <div className="flex items-start justify-between gap-4 pb-3">
          <div className="flex flex-col gap-1">
            <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-gold-light-tint px-2.5 py-0.5 font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
              Validação Antifraude Única
            </span>
            <h2
              id="cpf-redeem-modal-title"
              className="mt-1 font-serif text-[22px] font-semibold leading-7 text-primary"
            >
              Ativar sua primeira cortesia
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar janela de validação"
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-border-delicate bg-canvas-cream text-on-surface-variant hover:bg-wine-soft-tint cursor-pointer"
          >
            ✕
          </button>
        </div>

        {(placeName || benefitTitle) && (
          <div className="mb-4 rounded-[0.75rem] border border-border-delicate bg-wine-soft-tint/70 px-3.5 py-3">
            {placeName ? (
              <span className="block font-sans text-[11px] font-semibold uppercase tracking-[0.04em] text-secondary">
                {placeName}
              </span>
            ) : null}
            {benefitTitle ? (
              <span className="mt-0.5 block font-serif text-[16px] font-semibold text-primary">
                {benefitTitle}
              </span>
            ) : null}
          </div>
        )}

        <p className="mb-4 font-sans text-[13px] leading-5 text-on-surface-variant">
          Para proteger as cortesias exclusivas dos restaurantes parceiros,
          solicitamos seu CPF{" "}
          <strong className="font-semibold text-primary">
            apenas neste primeiro resgate
          </strong>
          . Armazenamos somente uma assinatura criptográfica única — seu CPF não
          fica visível nem será pedido novamente.
        </p>

        <form
          onSubmit={(event) => void handleSubmit(event)}
          className="flex flex-col gap-4"
        >
          {errorMessage ? (
            <div
              role="alert"
              className="flex flex-col gap-2 rounded-[0.5rem] border border-error/30 bg-wine-soft-tint px-3.5 py-2.5 font-sans text-[13px] text-error"
            >
              <span>{errorMessage}</span>
              {isConflict ? (
                <Link
                  href="/vouchers"
                  onClick={onClose}
                  className="font-semibold text-primary-container underline"
                >
                  Abrir meu voucher ativo na Carteira →
                </Link>
              ) : null}
            </div>
          ) : null}

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="redeem-cpf-input"
              className="font-sans text-[13px] font-semibold text-primary"
            >
              CPF do titular
            </label>
            <input
              id="redeem-cpf-input"
              type="text"
              inputMode="numeric"
              autoComplete="off"
              maxLength={14}
              value={cpfInput}
              onChange={(event) =>
                setCpfInput(formatCpfMask(event.target.value))
              }
              placeholder="000.000.000-00"
              required
              className="h-12 rounded-[0.5rem] border border-border-delicate bg-surface-card px-3.5 font-mono text-[16px] tracking-wider text-on-surface placeholder:font-sans placeholder:tracking-normal placeholder:text-outline focus:border-primary-container focus:outline-none focus:ring-3 focus:ring-primary-container/10"
            />
          </div>

          <div className="flex flex-col gap-2 pt-1">
            <Button
              type="submit"
              variant="primary"
              fullWidth
              disabled={isSubmitting}
            >
              {isSubmitting
                ? "Validando & emitindo voucher..."
                : "Validar CPF e Emitir Voucher"}
            </Button>

            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="w-full py-2 font-sans text-[13px] font-semibold text-on-surface-variant hover:text-primary cursor-pointer"
            >
              Cancelar
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
