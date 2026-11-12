<?php
namespace App\Support;
use Closure;
use Throwable;
final class DbSafe
{
    public static function call(Closure $callback, mixed $fallback = []): mixed
    {
        try { return $callback(); } catch (Throwable) { return $fallback; }
    }
}
