<?php

namespace Tests\Unit;

use App\Services\Voucher\CpfValidator;
use Tests\TestCase;

class CpfValidatorTest extends TestCase
{
    /**
     * Ensure normalize removes punctuation and non-digit characters cleanly.
     */
    public function test_normalize_strips_mask_and_non_digits(): void
    {
        $validator = new CpfValidator;

        $this->assertSame('52998224725', $validator->normalize('529.982.247-25'));
        $this->assertSame('12345678909', $validator->normalize(' 123 456 789-09 '));
        $this->assertSame('', $validator->normalize('abc---'));
    }

    /**
     * Ensure mathematically valid CPFs pass with or without formatting.
     */
    public function test_is_valid_accepts_valid_cpfs_with_or_without_mask(): void
    {
        $validator = new CpfValidator;

        $this->assertTrue($validator->isValid('52998224725'));
        $this->assertTrue($validator->isValid('529.982.247-25'));
        $this->assertTrue($validator->isValid('111.444.777-35'));
        $this->assertTrue($validator->isValid('123.456.789-09'));
    }

    /**
     * Ensure invalid length, repeated digits, and wrong check digits are rejected.
     */
    public function test_is_valid_rejects_invalid_length_repeated_digits_and_wrong_check_digits(): void
    {
        $validator = new CpfValidator;

        $this->assertFalse($validator->isValid(''));
        $this->assertFalse($validator->isValid('1234567890'));
        $this->assertFalse($validator->isValid('123456789012'));
        $this->assertFalse($validator->isValid('11111111111'));
        $this->assertFalse($validator->isValid('000.000.000-00'));
        $this->assertFalse($validator->isValid('529.982.247-26'));
        $this->assertFalse($validator->isValid('529.982.247-15'));
    }

    /**
     * Ensure hash is deterministic for masked and unmasked inputs and never leaks plaintext CPF.
     */
    public function test_hash_returns_deterministic_hmac_without_plaintext(): void
    {
        $validator = new CpfValidator;

        $maskedHash = $validator->hash('529.982.247-25');
        $rawHash = $validator->hash('52998224725');

        $this->assertSame($rawHash, $maskedHash);
        $this->assertSame(64, strlen($rawHash));
        $this->assertStringNotContainsString('52998224725', $rawHash);
    }
}
