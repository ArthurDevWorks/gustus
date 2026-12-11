import { apiRequest } from "./client";
import type {
  RedeemVoucherPayload,
  RedeemVoucherResponse,
  VoucherWalletResponse,
} from "./types";

/**
 * Fetch the authenticated user's voucher wallet and monthly loyalty metrics.
 */
export async function listVouchers(): Promise<VoucherWalletResponse> {
  return apiRequest<VoucherWalletResponse>("/vouchers", {
    method: "GET",
  });
}

/**
 * Redeem an active courtesy benefit into a voucher, sending CPF only on first redemption.
 */
export async function redeemVoucher(
  payload: RedeemVoucherPayload,
): Promise<RedeemVoucherResponse> {
  return apiRequest<RedeemVoucherResponse>("/vouchers/redeem", {
    method: "POST",
    body: payload,
  });
}
