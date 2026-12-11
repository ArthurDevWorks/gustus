<?php

namespace App\Services\Voucher;

/**
 * Pure Brazilian CPF normalization, check-digit validation, and keyed hashing utility.
 */
class CpfValidator
{
    /**
     * Strip formatting characters and keep only numeric digits.
     */
    public function normalize(string $cpf): string
    {
        return preg_replace('/\D+/', '', $cpf) ?? '';
    }

    /**
     * Validate length, reject repeated-digit sequences, and verify both CPF check digits.
     */
    public function isValid(string $cpf): bool
    {
        $digits = $this->normalize($cpf);

        if (strlen($digits) !== 11) {
            return false;
        }

        if (preg_match('/^(\d)\1{10}$/', $digits) === 1) {
            return false;
        }

        $firstDigit = $this->calculateCheckDigit($digits, 9, 10);

        if ((int) $digits[9] !== $firstDigit) {
            return false;
        }

        $secondDigit = $this->calculateCheckDigit($digits, 10, 11);

        return (int) $digits[10] === $secondDigit;
    }

    /**
     * Compute a deterministic HMAC-SHA256 hash using the application key without storing plaintext CPF.
     */
    public function hash(string $cpf): string
    {
        $normalized = $this->normalize($cpf);
        $secret = (string) config('app.key');

        return hash_hmac('sha256', $normalized, $secret);
    }

    /**
     * Calculate a single CPF check digit across the specified prefix length.
     */
    private function calculateCheckDigit(string $digits, int $length, int $initialWeight): int
    {
        $sum = 0;

        for ($index = 0; $index < $length; $index++) {
            $sum += ((int) $digits[$index]) * ($initialWeight - $index);
        }

        $remainder = ($sum * 10) % 11;

        return $remainder === 10 ? 0 : $remainder;
    }
}
