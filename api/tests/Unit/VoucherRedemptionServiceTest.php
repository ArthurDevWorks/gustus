<?php

namespace Tests\Unit;

use App\Models\Benefit;
use App\Models\Partner;
use App\Models\User;
use App\Models\Voucher;
use App\Services\Voucher\CpfValidator;
use App\Services\Voucher\DuplicateActiveVoucherException;
use App\Services\Voucher\VoucherRedemptionService;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Validation\ValidationException;
use Tests\TestCase;

class VoucherRedemptionServiceTest extends TestCase
{
    use RefreshDatabase;

    /**
     * Ensure first redemption requires valid CPF, persists cpf_hash, and issues unique code/qr_token.
     */
    public function test_first_redemption_persists_cpf_hash_and_issues_active_voucher(): void
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::factory()->create(['cpf_hash' => null]);
        $benefit = Benefit::query()->where('active', true)->firstOrFail();

        /** @var VoucherRedemptionService $service */
        $service = app(VoucherRedemptionService::class);
        $voucher = $service->redeem($user, $benefit->id, '529.982.247-25');

        $this->assertNotEmpty($voucher->id);
        $this->assertMatchesRegularExpression('/^BSB-NOITE-[A-Z0-9]{4}$/', $voucher->code);
        $this->assertSame(48, strlen($voucher->qr_token));
        $this->assertSame('active', $voucher->status);
        $this->assertTrue($voucher->expires_at->isFuture());

        $user->refresh();
        $expectedHash = app(CpfValidator::class)->hash('52998224725');
        $this->assertSame($expectedHash, $user->cpf_hash);
    }

    /**
     * Ensure missing or invalid CPF on first redemption throws ValidationException.
     */
    public function test_first_redemption_rejects_missing_or_invalid_cpf(): void
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::factory()->create(['cpf_hash' => null]);
        $benefit = Benefit::query()->where('active', true)->firstOrFail();

        /** @var VoucherRedemptionService $service */
        $service = app(VoucherRedemptionService::class);

        try {
            $service->redeem($user, $benefit->id, null);
            $this->fail('Expected ValidationException when CPF is omitted on first redemption.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('cpf', $exception->errors());
        }

        try {
            $service->redeem($user, $benefit->id, '111.111.111-11');
            $this->fail('Expected ValidationException when CPF is invalid.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('cpf', $exception->errors());
        }

        $this->assertNull($user->fresh()?->cpf_hash);
    }

    /**
     * Ensure second redemption of another benefit succeeds without supplying CPF again.
     */
    public function test_second_redemption_for_different_benefit_succeeds_without_cpf(): void
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::factory()->create(['cpf_hash' => null]);
        $benefits = Benefit::query()->where('active', true)->take(2)->get();
        $this->assertCount(2, $benefits);

        /** @var VoucherRedemptionService $service */
        $service = app(VoucherRedemptionService::class);

        $firstVoucher = $service->redeem($user, $benefits[0]->id, '529.982.247-25');
        $secondVoucher = $service->redeem($user, $benefits[1]->id, null);

        $this->assertNotSame($firstVoucher->id, $secondVoucher->id);
        $this->assertNotSame($firstVoucher->code, $secondVoucher->code);
        $this->assertNotSame($firstVoucher->qr_token, $secondVoucher->qr_token);
        $this->assertSame(2, Voucher::query()->where('user_id', $user->id)->count());
    }

    /**
     * Ensure active duplicate redemption of the same benefit throws DuplicateActiveVoucherException.
     */
    public function test_blocks_duplicate_active_voucher_for_same_benefit_and_user(): void
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::factory()->create(['cpf_hash' => null]);
        $benefit = Benefit::query()->where('active', true)->firstOrFail();

        /** @var VoucherRedemptionService $service */
        $service = app(VoucherRedemptionService::class);
        $service->redeem($user, $benefit->id, '529.982.247-25');

        $this->expectException(DuplicateActiveVoucherException::class);
        $service->redeem($user, $benefit->id);
    }

    /**
     * Ensure redeeming a benefit with a CPF already linked to another user is blocked.
     */
    public function test_blocks_cpf_already_bound_to_another_account(): void
    {
        $this->seed(DatabaseSeeder::class);

        $cpfHash = app(CpfValidator::class)->hash('52998224725');
        User::factory()->create(['cpf_hash' => $cpfHash]);

        $secondUser = User::factory()->create(['cpf_hash' => null]);
        $benefit = Benefit::query()->where('active', true)->firstOrFail();

        /** @var VoucherRedemptionService $service */
        $service = app(VoucherRedemptionService::class);

        try {
            $service->redeem($secondUser, $benefit->id, '529.982.247-25');
            $this->fail('Expected ValidationException when CPF belongs to another account.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('cpf', $exception->errors());
        }
    }

    /**
     * Ensure inactive benefit or inactive partner cannot be redeemed.
     */
    public function test_rejects_inactive_benefit_or_inactive_partner(): void
    {
        $this->seed(DatabaseSeeder::class);

        $user = User::factory()->create(['cpf_hash' => app(CpfValidator::class)->hash('52998224725')]);
        $benefit = Benefit::query()->with('partner')->firstOrFail();
        $benefit->update(['active' => false]);

        /** @var VoucherRedemptionService $service */
        $service = app(VoucherRedemptionService::class);

        try {
            $service->redeem($user, $benefit->id);
            $this->fail('Expected ValidationException for inactive benefit.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('benefit_id', $exception->errors());
        }

        $benefit->update(['active' => true]);
        $benefit->partner->update(['active' => false]);

        try {
            $service->redeem($user, $benefit->id);
            $this->fail('Expected ValidationException for inactive partner.');
        } catch (ValidationException $exception) {
            $this->assertArrayHasKey('benefit_id', $exception->errors());
        }
    }
}
