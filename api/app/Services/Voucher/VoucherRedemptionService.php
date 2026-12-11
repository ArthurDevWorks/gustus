<?php

namespace App\Services\Voucher;

use App\Models\Benefit;
use App\Models\User;
use App\Models\Voucher;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use RuntimeException;

/**
 * Transactional voucher redemption service enforcing on-demand CPF validation and anti-fraud rules.
 */
class VoucherRedemptionService
{
    private const CODE_PREFIX = 'BSB-NOITE-';

    private const UNAMBIGUOUS_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

    private const VOUCHER_TTL_DAYS = 14;

    public function __construct(
        private readonly CpfValidator $cpfValidator
    ) {}

    /**
     * Redeem an active partner courtesy into a unique active voucher within a database transaction.
     *
     * @throws ValidationException
     * @throws DuplicateActiveVoucherException
     */
    public function redeem(
        User $user,
        string $benefitId,
        ?string $cpf = null,
        ?string $curatorId = null
    ): Voucher {
        $voucher = DB::transaction(function () use ($user, $benefitId, $cpf, $curatorId): Voucher {
            $lockedUser = User::query()->lockForUpdate()->findOrFail($user->id);

            $benefit = Benefit::query()
                ->with('partner.place.region')
                ->find($benefitId);

            $isBenefitAvailable = $benefit instanceof Benefit
                && $benefit->active === true
                && $benefit->partner !== null
                && $benefit->partner->active === true;

            if (! $isBenefitAvailable) {
                throw ValidationException::withMessages([
                    'benefit_id' => ['Esta cortesia não está disponível ou foi encerrada pelo parceiro.'],
                ]);
            }

            if ($lockedUser->cpf_hash === null) {
                $this->attachValidatedCpfHash($lockedUser, $cpf);
            }

            $hasActiveDuplicate = Voucher::query()
                ->where('user_id', $lockedUser->id)
                ->where('benefit_id', $benefit->id)
                ->where('status', 'active')
                ->where('expires_at', '>', now())
                ->exists();

            if ($hasActiveDuplicate) {
                throw new DuplicateActiveVoucherException(
                    'Você já possui um voucher ativo para esta cortesia.'
                );
            }

            $code = $this->generateUniqueCode();
            $qrToken = $this->generateUniqueQrToken();

            $created = Voucher::create([
                'user_id' => $lockedUser->id,
                'benefit_id' => $benefit->id,
                'curator_id' => $curatorId,
                'code' => $code,
                'qr_token' => $qrToken,
                'status' => 'active',
                'expires_at' => now()->addDays(self::VOUCHER_TTL_DAYS),
            ]);

            $created->setRelation('benefit', $benefit);
            $created->setRelation('user', $lockedUser);

            return $created;
        });

        $user->refresh();

        return $voucher;
    }

    /**
     * Validate the user's first CPF submission and persist its unique keyed hash.
     *
     * @throws ValidationException
     */
    private function attachValidatedCpfHash(User $lockedUser, ?string $cpf): void
    {
        $rawCpf = trim((string) ($cpf ?? ''));

        if ($rawCpf === '') {
            throw ValidationException::withMessages([
                'cpf' => ['Informe seu CPF para validar o primeiro resgate de cortesia.'],
            ]);
        }

        if (! $this->cpfValidator->isValid($rawCpf)) {
            throw ValidationException::withMessages([
                'cpf' => ['O CPF informado é inválido. Verifique os 11 dígitos e tente novamente.'],
            ]);
        }

        $cpfHash = $this->cpfValidator->hash($rawCpf);

        $isCpfUsedByAnotherAccount = User::query()
            ->where('cpf_hash', $cpfHash)
            ->where('id', '!=', $lockedUser->id)
            ->exists();

        if ($isCpfUsedByAnotherAccount) {
            throw ValidationException::withMessages([
                'cpf' => ['Este CPF já está vinculado a outra conta Gustus.'],
            ]);
        }

        $lockedUser->cpf_hash = $cpfHash;
        $lockedUser->save();
    }

    /**
     * Generate a unique human-readable voucher code formatted as BSB-NOITE-XXXX.
     */
    private function generateUniqueCode(): string
    {
        $alphabetLength = strlen(self::UNAMBIGUOUS_ALPHABET);

        for ($attempt = 0; $attempt < 15; $attempt++) {
            $suffix = '';

            for ($position = 0; $position < 4; $position++) {
                $index = random_int(0, $alphabetLength - 1);
                $suffix .= self::UNAMBIGUOUS_ALPHABET[$index];
            }

            $candidate = self::CODE_PREFIX.$suffix;

            if (! Voucher::query()->where('code', $candidate)->exists()) {
                return $candidate;
            }
        }

        throw new RuntimeException('Não foi possível gerar um código único para o voucher.');
    }

    /**
     * Generate a cryptographically random unique token for QR Code verification.
     */
    private function generateUniqueQrToken(): string
    {
        for ($attempt = 0; $attempt < 10; $attempt++) {
            $candidate = bin2hex(random_bytes(24));

            if (! Voucher::query()->where('qr_token', $candidate)->exists()) {
                return $candidate;
            }
        }

        throw new RuntimeException('Não foi possível gerar um token QR único para o voucher.');
    }
}
