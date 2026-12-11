"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { CpfRedeemModal } from "@/components/vouchers/CpfRedeemModal";
import { SignedCollectionsSection } from "@/components/vouchers/SignedCollectionsSection";
import { VoucherTicketCard } from "@/components/vouchers/VoucherTicketCard";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api/client";
import { listCollections } from "@/lib/api/collections";
import type {
  LoyaltySummary,
  RedeemVoucherResponse,
  SignedCollection,
  VoucherItem,
  VoucherWalletResponse,
} from "@/lib/api/types";
import { listVouchers, redeemVoucher } from "@/lib/api/vouchers";
import {
  loadOfflineVoucherWallet,
  saveOfflineVoucherWallet,
} from "@/lib/vouchers/offlineCache";

const EMPTY_SUMMARY: LoyaltySummary = {
  dates_this_month: 0,
  active_vouchers_count: 0,
  estimated_savings_brl: 0,
};

interface PendingCpfTarget {
  benefitId: string;
  placeName?: string;
  benefitTitle?: string;
}

/**
 * Interactive Experiences Wallet (/vouchers) with offline localStorage cache, QR tickets, and Signed Collections.
 */
export function VouchersWalletClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoading: isLoadingAuth, updateUser } = useAuth();

  const [vouchers, setVouchers] = useState<VoucherItem[]>([]);
  const [loyaltySummary, setLoyaltySummary] =
    useState<LoyaltySummary>(EMPTY_SUMMARY);
  const [selectedVoucherId, setSelectedVoucherId] = useState<string | null>(
    null,
  );
  const [isLoadingWallet, setIsLoadingWallet] = useState(false);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  const [offlineSyncedAt, setOfflineSyncedAt] = useState<string | null>(null);
  const [walletError, setWalletError] = useState<string | null>(null);
  const [redeemFeedback, setRedeemFeedback] = useState<string | null>(null);

  const [collections, setCollections] = useState<SignedCollection[]>([]);
  const [isLoadingCollections, setIsLoadingCollections] = useState(true);

  const [pendingCpfTarget, setPendingCpfTarget] =
    useState<PendingCpfTarget | null>(null);
  const [isRedeemingDirect, setIsRedeemingDirect] = useState(false);
  const handledQueryBenefitRef = useRef<string | null>(null);

  const applyWalletData = useCallback(
    (wallet: VoucherWalletResponse, userId?: string) => {
      setVouchers(wallet.vouchers);
      setLoyaltySummary(wallet.loyalty_summary);
      saveOfflineVoucherWallet(wallet, userId);

      if (wallet.vouchers.length > 0) {
        setSelectedVoucherId((current) => {
          const stillExists = wallet.vouchers.some(
            (item) => item.id === current,
          );
          return stillExists ? current : wallet.vouchers[0].id;
        });
      } else {
        setSelectedVoucherId(null);
      }
    },
    [],
  );

  const refreshWallet = useCallback(async () => {
    if (!user) {
      return;
    }

    setIsLoadingWallet(true);
    setWalletError(null);
    setIsOfflineMode(false);

    try {
      const wallet = await listVouchers();
      applyWalletData(wallet, user.id);
    } catch (error) {
      const cached = loadOfflineVoucherWallet(user.id);

      if (cached) {
        setVouchers(cached.vouchers);
        setLoyaltySummary(cached.loyalty_summary);
        setOfflineSyncedAt(cached.synced_at);
        setIsOfflineMode(true);

        if (cached.vouchers.length > 0) {
          setSelectedVoucherId((current) => current ?? cached.vouchers[0].id);
        }
      } else if (error instanceof ApiError) {
        setWalletError(error.message);
      } else {
        setWalletError("Não foi possível carregar sua carteira de vouchers.");
      }
    } finally {
      setIsLoadingWallet(false);
    }
  }, [user, applyWalletData]);

  // Load signed collections (public)
  useEffect(() => {
    let isActive = true;

    const load = async () => {
      setIsLoadingCollections(true);
      try {
        const items = await listCollections();
        if (isActive) {
          setCollections(items);
        }
      } catch {
        // Offline or unreachable collections simply show empty state gracefully.
      } finally {
        if (isActive) {
          setIsLoadingCollections(false);
        }
      }
    };

    void load();

    return () => {
      isActive = false;
    };
  }, []);

  // Load user's wallet or offline fallback when session finishes hydrating
  useEffect(() => {
    if (isLoadingAuth) {
      return;
    }

    let isActive = true;

    const syncWallet = async () => {
      if (!user) {
        await Promise.resolve();
        const offlineCached = loadOfflineVoucherWallet();
        if (isActive && offlineCached) {
          setVouchers(offlineCached.vouchers);
          setLoyaltySummary(offlineCached.loyalty_summary);
          setOfflineSyncedAt(offlineCached.synced_at);
          setIsOfflineMode(true);
          if (offlineCached.vouchers.length > 0) {
            setSelectedVoucherId(offlineCached.vouchers[0].id);
          }
        }
        return;
      }

      await Promise.resolve();
      if (isActive) {
        await refreshWallet();
      }
    };

    void syncWallet();

    return () => {
      isActive = false;
    };
  }, [user, isLoadingAuth, refreshWallet]);

  const initiateRedemption = useCallback(
    async (benefitId: string, placeName?: string, benefitTitle?: string) => {
      if (!user) {
        router.push("/login");
        return;
      }

      setWalletError(null);
      setRedeemFeedback(null);

      if (!user.has_cpf) {
        setPendingCpfTarget({ benefitId, placeName, benefitTitle });
        return;
      }

      setIsRedeemingDirect(true);

      try {
        const response = await redeemVoucher({ benefit_id: benefitId });
        updateUser(response.user);
        setRedeemFeedback(
          `Voucher ${response.voucher.code} emitido e salvo na sua carteira!`,
        );
        setSelectedVoucherId(response.voucher.id);
        await refreshWallet();
      } catch (error) {
        if (error instanceof ApiError) {
          const fieldMessage =
            error.errors?.cpf?.[0] ?? error.errors?.benefit_id?.[0];
          setWalletError(fieldMessage || error.message);
        } else {
          setWalletError("Não foi possível concluir o resgate da cortesia.");
        }
      } finally {
        setIsRedeemingDirect(false);
      }
    },
    [user, router, updateUser, refreshWallet],
  );

  // Support direct redemption via ?benefit_id=... query parameter
  useEffect(() => {
    const queryBenefitId = searchParams.get("benefit_id");

    if (
      !queryBenefitId ||
      isLoadingAuth ||
      !user ||
      handledQueryBenefitRef.current === queryBenefitId
    ) {
      return;
    }

    handledQueryBenefitRef.current = queryBenefitId;
    router.replace("/vouchers");
    void initiateRedemption(queryBenefitId);
  }, [searchParams, isLoadingAuth, user, router, initiateRedemption]);

  const handleModalRedeemed = (response: RedeemVoucherResponse) => {
    updateUser(response.user);
    setPendingCpfTarget(null);
    setRedeemFeedback(
      `Voucher ${response.voucher.code} emitido e salvo para uso offline!`,
    );
    setSelectedVoucherId(response.voucher.id);
    void refreshWallet();
  };

  const featuredVoucher =
    vouchers.find((item) => item.id === selectedVoucherId) ??
    vouchers[0] ??
    null;

  const secondaryVouchers = featuredVoucher
    ? vouchers.filter((item) => item.id !== featuredVoucher.id)
    : [];

  return (
    <div className="flex min-w-0 flex-col gap-8">
      {/* Header & Loyalty Metrics */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-wine-soft-tint px-3 py-1">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-secondary-accent"
            />
            <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-primary-container">
              Carteira de Experiências • DF
            </span>
          </div>

          {user ? (
            <span className="font-sans text-[12px] font-semibold text-secondary">
              Nível {user.membership_tier === "standard" ? "Gustus" : user.membership_tier}
            </span>
          ) : null}
        </div>

        <div>
          <h1 className="font-serif text-[28px] font-medium leading-9 text-primary md:text-[36px] md:leading-[44px]">
            Vouchers &amp; Coleções
          </h1>
          <p className="mt-1 font-sans text-[14px] leading-6 text-on-surface-variant">
            {loyaltySummary.active_vouchers_count > 0
              ? `Você possui ${loyaltySummary.active_vouchers_count} ${
                  loyaltySummary.active_vouchers_count === 1
                    ? "cortesia ativa"
                    : "cortesias ativas"
                } pronta${loyaltySummary.active_vouchers_count === 1 ? "" : "s"} para apresentar.`
              : "Resgate cortesias exclusivas no Modo Sair e apresente o QR Code offline nos restaurantes parceiros."}
          </p>
        </div>

        {/* Loyalty Summary Card */}
        {(user || isOfflineMode) && (
          <div className="flex flex-wrap items-center justify-between gap-4 rounded-[1rem] border border-border-delicate bg-surface-card p-4 shadow-level-1">
            <div className="flex items-center gap-3.5">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gold-light-tint text-secondary">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="currentColor"
                  className="h-5 w-5"
                >
                  <path d="M12 21.35 10.55 20.03C5.4 15.36 2 12.27 2 8.5 2 5.41 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.08C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.41 22 8.5c0 3.77-3.4 6.86-8.55 11.53L12 21.35Z" />
                </svg>
              </div>

              <div className="flex flex-col">
                <span className="font-sans text-[14px] font-semibold text-on-surface">
                  {loyaltySummary.dates_this_month}{" "}
                  {loyaltySummary.dates_this_month === 1
                    ? "encontro vivido este mês"
                    : "encontros vividos este mês"}
                </span>
                <span className="font-sans text-[13px] text-on-surface-variant">
                  R$ {loyaltySummary.estimated_savings_brl} economizados em
                  cortesias
                </span>
              </div>
            </div>

            <div className="flex items-center gap-4 border-t border-border-delicate pt-2 sm:border-t-0 sm:border-l sm:pt-0 sm:pl-4">
              <div className="flex flex-col sm:items-end">
                <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.05em] text-secondary">
                  Vouchers Ativos
                </span>
                <span className="font-serif text-[22px] font-semibold leading-6 text-primary">
                  {loyaltySummary.active_vouchers_count}
                </span>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Offline / Feedback / Error Banners */}
      {isOfflineMode ? (
        <div
          role="status"
          className="flex flex-wrap items-center justify-between gap-2 rounded-[0.75rem] border border-tertiary-accent/40 bg-gold-light-tint px-4 py-3 font-sans text-[13px] text-primary"
        >
          <span>
            <strong>Modo offline</strong> — exibindo voucher salvo no
            dispositivo
            {offlineSyncedAt
              ? ` (sincronizado em ${new Date(offlineSyncedAt).toLocaleString("pt-BR")})`
              : ""}
            .
          </span>
          {user ? (
            <button
              type="button"
              onClick={() => void refreshWallet()}
              className="font-semibold text-secondary underline cursor-pointer"
            >
              Tentar sincronizar
            </button>
          ) : null}
        </div>
      ) : null}

      {redeemFeedback ? (
        <div
          role="status"
          className="rounded-[0.75rem] border border-emerald-700/25 bg-emerald-50 px-4 py-3 font-sans text-[13px] font-semibold text-emerald-900"
        >
          {redeemFeedback}
        </div>
      ) : null}

      {walletError ? (
        <div
          role="alert"
          className="rounded-[0.75rem] border border-error/30 bg-wine-soft-tint px-4 py-3 font-sans text-[13px] text-error"
        >
          {walletError}
        </div>
      ) : null}

      {/* Auth Gate (when not logged in and no offline cache) */}
      {!isLoadingAuth && !user && !isOfflineMode ? (
        <Card className="flex flex-col items-start gap-4 rounded-[1rem] bg-wine-soft-tint/40">
          <h2 className="font-serif text-[22px] font-medium text-primary">
            Entre para acessar seus vouchers offline
          </h2>
          <p className="font-sans text-[14px] leading-6 text-on-surface-variant">
            Seus vouchers ficam salvos no dispositivo após o primeiro
            carregamento para apresentação sem internet no restaurante.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/login">
              <Button variant="primary">Entrar na conta</Button>
            </Link>
            <Link href="/cadastro">
              <Button variant="secondary">Criar conta gratuita</Button>
            </Link>
          </div>
        </Card>
      ) : null}

      {/* Wallet Loading Skeleton */}
      {(isLoadingAuth || isLoadingWallet || isRedeemingDirect) && (
        <div className="h-80 animate-pulse rounded-[1rem] bg-surface-cream-hover" />
      )}

      {/* Featured Voucher Ticket */}
      {!isLoadingAuth && !isLoadingWallet && featuredVoucher ? (
        <section aria-labelledby="active-ticket-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-0.5">
            <h2
              id="active-ticket-heading"
              className="font-sans text-[11px] font-semibold uppercase tracking-[0.06em] text-secondary"
            >
              Pronto para Apresentar
            </h2>
            <span className="font-sans text-[12px] text-on-surface-variant">
              QR Code local • Sem dependência de rede
            </span>
          </div>

          <VoucherTicketCard voucher={featuredVoucher} />
        </section>
      ) : null}

      {/* Empty Wallet State for Authenticated User */}
      {!isLoadingAuth && !isLoadingWallet && user && vouchers.length === 0 ? (
        <Card className="flex flex-col items-start gap-3 rounded-[1rem]">
          <h2 className="font-serif text-[20px] font-medium text-primary">
            Sua carteira ainda está vazia
          </h2>
          <p className="font-sans text-[14px] leading-6 text-on-surface-variant">
            Gere um dossiê no Modo Sair ou escolha uma cortesia nas Coleções
            Assinadas abaixo para emitir seu primeiro voucher.
          </p>
          <Link href="/modo-sair">
            <Button variant="primary">Explorar Restaurantes no Modo Sair</Button>
          </Link>
        </Card>
      ) : null}

      {/* Saved / Secondary Vouchers List */}
      {!isLoadingWallet && secondaryVouchers.length > 0 ? (
        <section aria-labelledby="saved-vouchers-heading" className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2
                id="saved-vouchers-heading"
                className="font-serif text-[20px] font-medium text-primary"
              >
                Vouchers Salvos
              </h2>
              <p className="font-sans text-[13px] text-on-surface-variant">
                Toque em um cartão para abrir o QR Code completo
              </p>
            </div>
            <span className="rounded-full bg-surface-cream-hover px-2.5 py-0.5 font-sans text-[11px] font-semibold text-on-surface-variant">
              {secondaryVouchers.length}{" "}
              {secondaryVouchers.length === 1 ? "outro" : "outros"}
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {secondaryVouchers.map((item) => {
              const isExpired = item.status === "expired";
              const isRedeemed = item.status === "redeemed";

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedVoucherId(item.id)}
                  className="flex w-full items-center justify-between gap-3 rounded-[0.75rem] border border-border-delicate bg-surface-card p-4 text-left shadow-level-1 transition-colors hover:bg-surface-cream-hover/60 cursor-pointer"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-sans text-[11px] font-semibold uppercase tracking-[0.04em] text-secondary">
                        {item.place?.name ?? "Parceiro"} •{" "}
                        {item.place?.region_name ?? "DF"}
                      </span>
                      <span
                        className={`rounded px-1.5 py-0.5 font-sans text-[10px] font-semibold ${
                          isExpired || isRedeemed
                            ? "bg-surface-cream-hover text-on-surface-variant"
                            : "bg-gold-light-tint text-secondary"
                        }`}
                      >
                        {isExpired
                          ? "Expirado"
                          : isRedeemed
                            ? "Utilizado"
                            : "Ativo"}
                      </span>
                    </div>

                    <h3 className="mt-1 truncate font-serif text-[17px] font-semibold text-primary">
                      {item.benefit?.title ?? "Cortesia Exclusiva"}
                    </h3>

                    <span className="font-mono text-[12px] font-semibold text-on-surface-variant">
                      {item.code}
                    </span>
                  </div>

                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-wine-soft-tint font-sans text-[14px] font-semibold text-primary-container">
                    →
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Signed Collections Section */}
      <SignedCollectionsSection
        collections={collections}
        isLoading={isLoadingCollections}
        onRedeemBenefit={(benefitId, placeName, benefitTitle) =>
          void initiateRedemption(benefitId, placeName, benefitTitle)
        }
      />

      {pendingCpfTarget ? (
        <CpfRedeemModal
          benefitId={pendingCpfTarget.benefitId}
          placeName={pendingCpfTarget.placeName}
          benefitTitle={pendingCpfTarget.benefitTitle}
          onClose={() => setPendingCpfTarget(null)}
          onRedeemed={handleModalRedeemed}
        />
      ) : null}
    </div>
  );
}
