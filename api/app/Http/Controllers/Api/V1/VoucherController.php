<?php

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\V1\Voucher\RedeemVoucherRequest;
use App\Http\Resources\Api\V1\UserResource;
use App\Http\Resources\Api\V1\VoucherResource;
use App\Models\Voucher;
use App\Services\Voucher\DuplicateActiveVoucherException;
use App\Services\Voucher\VoucherRedemptionService;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

/**
 * Manages authenticated user voucher wallet listing and on-demand CPF redemption.
 */
class VoucherController extends Controller
{
    private const ESTIMATED_SAVING_PER_COURTESY_BRL = 90;

    public function __construct(
        private readonly VoucherRedemptionService $voucherRedemptionService
    ) {}

    /**
     * Return the authenticated user's vouchers (active first) and monthly loyalty metrics.
     */
    public function index(Request $request): JsonResponse
    {
        $user = $request->user();

        $vouchers = $user->vouchers()
            ->with('benefit.partner.place.region.city')
            ->orderByDesc('created_at')
            ->get();

        $sortedVouchers = $vouchers
            ->sortBy(function (Voucher $voucher): array {
                $isActive = $voucher->status === 'active' && ! $voucher->expires_at?->isPast();
                $priority = $isActive ? 0 : 1;
                $timestamp = -1 * ($voucher->created_at?->getTimestamp() ?? 0);

                return [$priority, $timestamp];
            })
            ->values();

        $startOfMonth = now()->startOfMonth();

        $activeVouchersCount = $sortedVouchers->filter(
            static fn (Voucher $voucher): bool => $voucher->status === 'active'
                && ! $voucher->expires_at?->isPast()
        )->count();

        $datesThisMonth = $sortedVouchers->filter(
            static fn (Voucher $voucher): bool => $voucher->created_at?->greaterThanOrEqualTo($startOfMonth)
                || $voucher->redeemed_at?->greaterThanOrEqualTo($startOfMonth)
        )->count();

        $savingsBasis = $sortedVouchers->filter(
            static fn (Voucher $voucher): bool => ($voucher->status === 'active' && ! $voucher->expires_at?->isPast())
                || $voucher->status === 'redeemed'
        )->count();

        $payload = [
            'vouchers' => VoucherResource::collection($sortedVouchers)->resolve(),
            'loyalty_summary' => [
                'dates_this_month' => $datesThisMonth,
                'active_vouchers_count' => $activeVouchersCount,
                'estimated_savings_brl' => $savingsBasis * self::ESTIMATED_SAVING_PER_COURTESY_BRL,
            ],
        ];

        return response()->json($payload, 200);
    }

    /**
     * Redeem an active benefit into a voucher, requiring CPF only on the user's first redemption.
     */
    public function redeem(RedeemVoucherRequest $request): JsonResponse
    {
        $validated = $request->validated();
        $user = $request->user();

        try {
            $voucher = $this->voucherRedemptionService->redeem(
                $user,
                (string) $validated['benefit_id'],
                $validated['cpf'] ?? null,
                $validated['curator_id'] ?? null
            );
        } catch (DuplicateActiveVoucherException $exception) {
            return response()->json([
                'message' => $exception->getMessage(),
                'code' => 'DUPLICATE_ACTIVE_VOUCHER',
            ], 409);
        }

        $voucher->load('benefit.partner.place.region.city');
        $user->load('city');

        $payload = [
            'voucher' => (new VoucherResource($voucher))->resolve(),
            'user' => (new UserResource($user))->resolve(),
        ];

        return response()->json($payload, 201);
    }
}
