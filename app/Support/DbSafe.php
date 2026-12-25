<?php

namespace App\Support;

use Closure;
use Throwable;

final class DbSafe
{
    /** @return array{value: mixed, available: bool} */
    public static function attempt(Closure $callback, mixed $fallback = []): array
    {
        try {
            return ['value' => $callback(), 'available' => true];
        } catch (Throwable) {
            return ['value' => $fallback, 'available' => false];
        }
    }

    public static function call(Closure $callback, mixed $fallback = []): mixed
    {
        return self::attempt($callback, $fallback)['value'];
    }
}
