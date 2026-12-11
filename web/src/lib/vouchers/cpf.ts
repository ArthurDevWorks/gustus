/**
 * Client-side CPF normalization, progressive masking, and check-digit validation.
 */

/**
 * Remove non-digit characters and limit to the 11 digits of a Brazilian CPF.
 */
export function normalizeCpf(value: string): string {
  return value.replace(/\D+/g, "").slice(0, 11);
}

/**
 * Apply progressive 000.000.000-00 formatting while typing a CPF.
 */
export function formatCpfMask(value: string): string {
  const digits = normalizeCpf(value);

  if (digits.length <= 3) {
    return digits;
  }

  if (digits.length <= 6) {
    return `${digits.slice(0, 3)}.${digits.slice(3)}`;
  }

  if (digits.length <= 9) {
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
  }

  return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9, 11)}`;
}

/**
 * Compute one CPF check digit across the specified digit prefix length.
 */
function calculateCheckDigit(
  digits: string,
  prefixLength: number,
  initialWeight: number,
): number {
  let sum = 0;

  for (let index = 0; index < prefixLength; index += 1) {
    sum += Number(digits[index]) * (initialWeight - index);
  }

  const remainder = (sum * 10) % 11;

  return remainder === 10 ? 0 : remainder;
}

/**
 * Validate length, reject repeated sequences, and verify both CPF check digits.
 */
export function isValidCpf(value: string): boolean {
  const digits = value.replace(/\D+/g, "");

  if (digits.length !== 11) {
    return false;
  }

  if (/^(\d)\1{10}$/.test(digits)) {
    return false;
  }

  const firstDigit = calculateCheckDigit(digits, 9, 10);

  if (Number(digits[9]) !== firstDigit) {
    return false;
  }

  const secondDigit = calculateCheckDigit(digits, 10, 11);

  return Number(digits[10]) === secondDigit;
}
