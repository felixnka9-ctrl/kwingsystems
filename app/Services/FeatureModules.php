<?php

namespace App\Services;

use App\Models\Setting;
use App\Support\DbSafe;
use InvalidArgumentException;

final class FeatureModules
{
    /** @var array<string, array{setting: string, default: bool}> */
    private const MODULES = [
        'careers' => ['setting' => 'enableCareersPortal', 'default' => false],
        'diaspora' => ['setting' => 'enableDiasporaPortal', 'default' => true],
    ];

    public static function enabled(string $module): bool
    {
        if (! isset(self::MODULES[$module])) {
            throw new InvalidArgumentException('Unknown feature module.');
        }

        $moduleSettings = self::MODULES[$module];

        return DbSafe::call(function () use ($moduleSettings): bool {
            $value = Setting::query()->where('key', $moduleSettings['setting'])->value('value');

            if ($value === null) {
                return $moduleSettings['default'];
            }

            return filter_var($value, FILTER_VALIDATE_BOOLEAN, FILTER_NULL_ON_FAILURE)
                ?? $moduleSettings['default'];
        }, $moduleSettings['default']);
    }
}
