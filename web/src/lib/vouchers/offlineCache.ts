import type {
  LoyaltySummary,
  VoucherItem,
  VoucherWalletResponse,
} from "@/lib/api/types";

export const OFFLINE_VOUCHERS_STORAGE_KEY = "gustus_offline_vouchers_v1";

export interface CachedVoucherWallet {
  user_id?: string;
  vouchers: VoucherItem[];
  loyalty_summary: LoyaltySummary;
  synced_at: string;
}

/**
 * Persist the authenticated user's voucher wallet in localStorage for offline access.
 */
export function saveOfflineVoucherWallet(
  wallet: VoucherWalletResponse,
  userId?: string,
): CachedVoucherWallet | null {
  if (typeof window === "undefined") {
    return null;
  }

  const record: CachedVoucherWallet = {
    user_id: userId,
    vouchers: wallet.vouchers,
    loyalty_summary: wallet.loyalty_summary,
    synced_at: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(
      OFFLINE_VOUCHERS_STORAGE_KEY,
      JSON.stringify(record),
    );
    return record;
  } catch {
    return null;
  }
}

/**
 * Retrieve cached vouchers from localStorage when the network or API is unreachable.
 */
export function loadOfflineVoucherWallet(
  userId?: string,
): CachedVoucherWallet | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = window.localStorage.getItem(OFFLINE_VOUCHERS_STORAGE_KEY);

  if (!raw) {
    return null;
  }

  try {
    const parsed = JSON.parse(raw) as CachedVoucherWallet;

    if (!Array.isArray(parsed.vouchers) || !parsed.loyalty_summary) {
      return null;
    }

    if (userId && parsed.user_id && parsed.user_id !== userId) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}

/**
 * Clear the locally cached offline voucher wallet (e.g. on explicit logout).
 */
export function clearOfflineVoucherWallet(): void {
  if (typeof window === "undefined") {
    return;
  }

  window.localStorage.removeItem(OFFLINE_VOUCHERS_STORAGE_KEY);
}
