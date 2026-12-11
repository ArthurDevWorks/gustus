<?php

namespace App\Services\Voucher;

use RuntimeException;

/**
 * Domain exception raised when a user tries to redeem a benefit they already hold actively.
 */
class DuplicateActiveVoucherException extends RuntimeException {}
