<?php

declare(strict_types=1);

use App\Enums\UserRole;
use App\Models\User;
use Illuminate\Contracts\Console\Kernel as ConsoleKernel;
use Illuminate\Support\Facades\Hash;
use Symfony\Component\Console\Output\BufferedOutput;

ini_set('display_errors', '0');
error_reporting(E_ALL);

header('Cache-Control: no-store, no-cache, must-revalidate, max-age=0');
header('Pragma: no-cache');
header('X-Content-Type-Options: nosniff');
header('X-Frame-Options: DENY');
header('Referrer-Policy: no-referrer');
header("Content-Security-Policy: default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; base-uri 'none'; frame-ancestors 'none'");

function cpanelInstallerProjectRoot(): ?string
{
    $parentDirectory = dirname(__DIR__);
    $candidates = [
        $parentDirectory,
        $parentDirectory.DIRECTORY_SEPARATOR.'kwings-app',
    ];

    foreach ($candidates as $candidate) {
        if (is_file($candidate.'/vendor/autoload.php') && is_file($candidate.'/bootstrap/app.php')) {
            $resolved = realpath($candidate);

            if ($resolved !== false) {
                return $resolved;
            }
        }
    }

    return null;
}

function cpanelInstallerEscape(string $value): string
{
    return htmlspecialchars($value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

function cpanelInstallerEnvValue(string $value): string
{
    $escapedValue = str_replace(
        ['\\', '"', "\r", "\n"],
        ['\\\\', '\\"', '\\r', '\\n'],
        $value,
    );

    return '"'.$escapedValue.'"';
}

function cpanelInstallerIsHttps(): bool
{
    return isset($_SERVER['HTTPS']) && strtolower((string) $_SERVER['HTTPS']) !== 'off' && $_SERVER['HTTPS'] !== '';
}

function cpanelInstallerEnvironmentContents(
    string $siteUrl,
    string $appKey,
    string $databaseHost,
    string $databasePort,
    string $databaseName,
    string $databaseUsername,
    string $databasePassword,
): string {
    $values = [
        'APP_NAME' => 'Kwing Systems',
        'APP_ENV' => 'production',
        'APP_KEY' => $appKey,
        'APP_DEBUG' => 'false',
        'APP_URL' => rtrim($siteUrl, '/'),
        'APP_LOCALE' => 'en',
        'APP_FALLBACK_LOCALE' => 'en',
        'APP_FAKER_LOCALE' => 'en_US',
        'APP_MAINTENANCE_DRIVER' => 'file',
        'BCRYPT_ROUNDS' => '12',
        'LOG_CHANNEL' => 'stack',
        'LOG_STACK' => 'single',
        'LOG_LEVEL' => 'error',
        'DB_CONNECTION' => 'mysql',
        'DB_HOST' => $databaseHost,
        'DB_PORT' => $databasePort,
        'DB_DATABASE' => $databaseName,
        'DB_USERNAME' => $databaseUsername,
        'DB_PASSWORD' => $databasePassword,
        'SESSION_DRIVER' => 'file',
        'SESSION_LIFETIME' => '120',
        'SESSION_ENCRYPT' => 'false',
        'SESSION_PATH' => '/',
        'SESSION_SECURE_COOKIE' => 'true',
        'SESSION_HTTP_ONLY' => 'true',
        'SESSION_SAME_SITE' => 'lax',
        'BROADCAST_CONNECTION' => 'log',
        'FILESYSTEM_DISK' => 'public',
        'QUEUE_CONNECTION' => 'sync',
        'CACHE_STORE' => 'file',
        'MAIL_MAILER' => 'log',
        'MAIL_FROM_ADDRESS' => 'hello@example.com',
        'MAIL_FROM_NAME' => 'Kwing Systems',
    ];

    $lines = [];

    foreach ($values as $key => $value) {
        $lines[] = $key.'='.cpanelInstallerEnvValue($value);
    }

    return implode("\n", $lines)."\n";
}

function cpanelInstallerIsInstallerEnvironment(string $projectRoot): bool
{
    $environmentPath = $projectRoot.'/.env';
    $inProgressPath = $projectRoot.'/.cpanel-installing';
    $ownershipPath = $projectRoot.'/.cpanel-installing-env.sha256';
    $contents = @file_get_contents($environmentPath);

    if (! is_file($inProgressPath) || $contents === false) {
        return false;
    }

    $currentHash = hash('sha256', $contents);

    if (is_file($ownershipPath)) {
        $ownershipData = json_decode((string) @file_get_contents($ownershipPath), true);

        if (! is_array($ownershipData) || ! isset($ownershipData['hashes']) || ! is_array($ownershipData['hashes'])) {
            return false;
        }

        foreach ($ownershipData['hashes'] as $knownHash) {
            if (is_string($knownHash) && preg_match('/^[a-f0-9]{64}$/', $knownHash) && hash_equals($knownHash, $currentHash)) {
                return true;
            }
        }

        return false;
    }

    return cpanelInstallerMatchesLegacyGeneratedEnvironment($contents);
}

function cpanelInstallerMatchesLegacyGeneratedEnvironment(string $contents): bool
{
    $expectedContents = cpanelInstallerEnvironmentContents(
        'https://example.com',
        'base64:'.str_repeat('A', 44),
        'localhost',
        '3306',
        'example_database',
        'example_user',
        'example_password',
    );
    preg_match_all('/^([A-Z_]+)=/m', $expectedContents, $expectedMatches);
    preg_match_all('/^([A-Z_]+)=/m', $contents, $actualMatches);

    if ($expectedMatches[1] !== $actualMatches[1]) {
        return false;
    }

    $expectedValues = [
        'APP_NAME' => 'Kwing Systems',
        'APP_ENV' => 'production',
        'APP_DEBUG' => 'false',
        'APP_LOCALE' => 'en',
        'APP_FALLBACK_LOCALE' => 'en',
        'APP_FAKER_LOCALE' => 'en_US',
        'APP_MAINTENANCE_DRIVER' => 'file',
        'BCRYPT_ROUNDS' => '12',
        'LOG_CHANNEL' => 'stack',
        'LOG_STACK' => 'single',
        'LOG_LEVEL' => 'error',
        'DB_CONNECTION' => 'mysql',
        'SESSION_DRIVER' => 'file',
        'SESSION_LIFETIME' => '120',
        'SESSION_ENCRYPT' => 'false',
        'SESSION_PATH' => '/',
        'SESSION_SECURE_COOKIE' => 'true',
        'SESSION_HTTP_ONLY' => 'true',
        'SESSION_SAME_SITE' => 'lax',
        'BROADCAST_CONNECTION' => 'log',
        'FILESYSTEM_DISK' => 'public',
        'QUEUE_CONNECTION' => 'sync',
        'CACHE_STORE' => 'file',
        'MAIL_MAILER' => 'log',
        'MAIL_FROM_ADDRESS' => 'hello@example.com',
        'MAIL_FROM_NAME' => 'Kwing Systems',
    ];

    foreach ($expectedValues as $key => $value) {
        if (! preg_match('/^'.preg_quote($key, '/').'="'.preg_quote($value, '/').'"$/m', $contents)) {
            return false;
        }
    }

    return preg_match('/^APP_KEY="base64:[A-Za-z0-9+\/=]{40,}"$/m', $contents) === 1
        && preg_match('/^APP_URL="https:\/\/.+"$/m', $contents) === 1;
}

function cpanelInstallerWriteEnvironmentOwnership(string $projectRoot, array $hashes): bool
{
    $ownershipPath = $projectRoot.'/.cpanel-installing-env.sha256';
    $temporaryPath = $projectRoot.'/.cpanel-installing-env-'.bin2hex(random_bytes(8)).'.tmp';
    $contents = json_encode(['hashes' => array_values(array_unique($hashes))], JSON_THROW_ON_ERROR)."\n";
    $handle = @fopen($temporaryPath, 'x');

    if ($handle === false) {
        return false;
    }

    $bytesWritten = fwrite($handle, $contents);
    fflush($handle);
    fclose($handle);
    @chmod($temporaryPath, 0600);

    if ($bytesWritten !== strlen($contents) || ! @rename($temporaryPath, $ownershipPath)) {
        @unlink($temporaryPath);

        return false;
    }

    return true;
}

function cpanelInstallerUpdateDatabaseEnvironment(
    string $projectRoot,
    string $databaseHost,
    string $databasePort,
    string $databaseName,
    string $databaseUsername,
    string $databasePassword,
): void {
    $environmentPath = $projectRoot.'/.env';
    $contents = @file_get_contents($environmentPath);

    if ($contents === false || ! cpanelInstallerIsInstallerEnvironment($projectRoot)) {
        throw new RuntimeException('environment_not_installer_owned');
    }

    $updatedContents = $contents;
    $databaseSettings = [
        'DB_HOST' => $databaseHost,
        'DB_PORT' => $databasePort,
        'DB_DATABASE' => $databaseName,
        'DB_USERNAME' => $databaseUsername,
        'DB_PASSWORD' => $databasePassword,
    ];

    foreach ($databaseSettings as $key => $value) {
        $replacement = $key.'='.cpanelInstallerEnvValue($value);
        $updatedContents = preg_replace_callback(
            '/^'.preg_quote($key, '/').'=.*$/m',
            static fn (): string => $replacement,
            $updatedContents,
            1,
            $replacementCount,
        );

        if ($updatedContents === null || $replacementCount !== 1) {
            throw new RuntimeException('environment_database_setting_missing');
        }
    }

    $oldHash = hash('sha256', $contents);
    $newHash = hash('sha256', $updatedContents);

    if (! cpanelInstallerWriteEnvironmentOwnership($projectRoot, [$oldHash, $newHash])) {
        throw new RuntimeException('environment_ownership_update_failed');
    }

    $temporaryPath = $projectRoot.'/.env.cpanel-'.bin2hex(random_bytes(8)).'.tmp';
    $handle = @fopen($temporaryPath, 'x');

    if ($handle === false) {
        throw new RuntimeException('environment_temporary_file_failed');
    }

    $bytesWritten = fwrite($handle, $updatedContents);
    fflush($handle);
    fclose($handle);
    @chmod($temporaryPath, 0600);

    if ($bytesWritten !== strlen($updatedContents) || ! @rename($temporaryPath, $environmentPath)) {
        @unlink($temporaryPath);
        throw new RuntimeException('environment_update_failed');
    }

    cpanelInstallerWriteEnvironmentOwnership($projectRoot, [$newHash]);
}

function cpanelInstallerFormatException(Throwable $exception, string $stage, array $secrets): string
{
    $diagnostics = ['Stage: '.$stage];
    $currentException = $exception;

    do {
        $message = trim(preg_replace('/[\x00-\x08\x0B\x0C\x0E-\x1F]/', ' ', $currentException->getMessage()) ?? '');
        $redactions = array_filter($secrets, static fn (string $secret): bool => $secret !== '');
        usort($redactions, static fn (string $first, string $second): int => strlen($second) <=> strlen($first));

        foreach ($redactions as $secret) {
            if (strlen($secret) >= 4) {
                $message = str_ireplace($secret, '[redacted]', $message);
            } else {
                $message = str_ireplace(
                    ["'{$secret}'", '"'.$secret.'"'],
                    ["'[redacted]'", '"[redacted]"'],
                    $message,
                );
            }
        }

        $message = preg_replace('/(password\s*[=:]\s*)([^\s,;]+)/i', '$1[redacted]', $message) ?? $message;
        $message = preg_replace('/(password\s+)([^\s,;]+)/i', '$1[redacted]', $message) ?? $message;

        $exceptionName = (new ReflectionClass($currentException))->getShortName();
        $exceptionCode = (string) $currentException->getCode();
        $codeLabel = $exceptionCode !== '' ? ' [code '.$exceptionCode.']' : '';
        $diagnostics[] = $exceptionName.$codeLabel.': '.($message !== '' ? $message : 'No error message was provided.');
        $currentException = $currentException->getPrevious();
    } while ($currentException !== null);

    return implode("\n", $diagnostics);
}

function cpanelInstallerEnvironmentSecrets(string $environmentPath): array
{
    $contents = @file_get_contents($environmentPath);

    if ($contents === false) {
        return [];
    }

    preg_match_all('/^([A-Z0-9_]+)="((?:\\\\.|[^"])*)"$/m', $contents, $matches, PREG_SET_ORDER);
    $secrets = [];

    foreach ($matches as $match) {
        if (preg_match('/(?:PASSWORD|SECRET|KEY|TOKEN)$/', $match[1]) === 1 && $match[2] !== '') {
            $secrets[] = $match[2];
            $secrets[] = stripcslashes($match[2]);
        }
    }

    return $secrets;
}

function cpanelInstallerRender(
    string $projectRoot,
    ?string $errorMessage,
    array $logs,
    bool $installationSucceeded,
    string $csrfToken,
    array $formValues,
): never {
    $environmentPath = $projectRoot.'/.env';
    $inProgressPath = $projectRoot.'/.cpanel-installing';
    $installedPath = $projectRoot.'/deployment/installed.lock';
    $isRetry = is_file($environmentPath) && is_file($inProgressPath) && ! is_file($installedPath);
    $isInstalled = is_file($installedPath) || (file_exists($environmentPath) && ! $isRetry);

    if ($isInstalled) {
        @unlink($projectRoot.'/deployment/setup-key.sha256');
    }

    $missingRequirements = [];

    if (PHP_VERSION_ID < 80300) {
        $missingRequirements[] = 'PHP 8.3 or newer';
    }

    foreach (['pdo_mysql', 'mbstring', 'openssl', 'fileinfo', 'xml', 'ctype', 'curl', 'tokenizer'] as $extension) {
        if (! extension_loaded($extension)) {
            $missingRequirements[] = $extension;
        }
    }

    $requirementsPassed = $missingRequirements === [];

    http_response_code($errorMessage !== null ? 400 : 200);

    if ($installationSucceeded) {
        http_response_code(200);
    }
    ?>
    <!doctype html>
    <html lang="en">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Deployment setup | Kwing Systems</title>
        <style>
            :root { color-scheme: light; font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif; color: #182033; background: #f4f2ee; }
            * { box-sizing: border-box; }
            body { margin: 0; padding: 32px 16px; }
            main { width: min(100%, 760px); margin: 0 auto; }
            header, section { border: 1px solid #e4e0d8; border-radius: 18px; background: #fff; box-shadow: 0 12px 36px rgb(24 32 51 / 6%); }
            header { padding: 28px; margin-bottom: 18px; background: #121a2d; color: #fff; }
            header p { margin: 8px 0 0; color: #d2b896; line-height: 1.6; }
            h1 { margin: 0; font-size: clamp(1.5rem, 5vw, 2.1rem); letter-spacing: -.03em; }
            h2 { margin: 0 0 16px; font-size: 1.05rem; }
            section { margin-bottom: 18px; padding: 24px; }
            .notice { border-radius: 12px; padding: 14px 16px; margin-bottom: 18px; line-height: 1.55; }
            .notice.error { color: #8a2020; background: #fff0ee; border: 1px solid #f3c5bd; white-space: pre-wrap; overflow-wrap: anywhere; }
            .notice.success { color: #14532d; background: #edf9f0; border: 1px solid #b9e4c5; }
            .notice.info { color: #39445b; background: #f4f6f9; border: 1px solid #dce2ec; }
            .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 16px; }
            label { display: block; margin-bottom: 16px; color: #39445b; font-size: .9rem; font-weight: 600; }
            input { width: 100%; min-height: 44px; margin-top: 7px; padding: 10px 12px; border: 1px solid #cfd5df; border-radius: 9px; color: #182033; background: #fff; font: inherit; }
            input:focus { outline: 3px solid rgb(183 151 108 / 24%); border-color: #8a6c45; }
            small, .help { color: #687184; font-size: .82rem; line-height: 1.55; }
            .help { margin: -8px 0 18px; }
            button { min-height: 46px; padding: 0 20px; border: 0; border-radius: 999px; color: #121a2d; background: #d2b896; font: inherit; font-weight: 700; cursor: pointer; }
            button:hover { background: #c7a77e; }
            button:disabled { cursor: not-allowed; opacity: .55; }
            ul.logs { padding-left: 20px; margin-bottom: 0; line-height: 1.8; }
            @media (max-width: 600px) { body { padding: 18px 12px; } header, section { padding: 20px; border-radius: 14px; } .grid { grid-template-columns: 1fr; gap: 0; } }
        </style>
    </head>
    <body>
    <main>
        <header>
            <h1>First-run deployment setup</h1>
            <p>Connect this private Laravel application to its production database and create the first administrator.</p>
        </header>

        <?php if ($installationSucceeded) { ?>
            <section aria-live="polite">
                <div class="notice success">The first-run installation completed.</div>
                <h2>Setup log</h2>
                <ul class="logs">
                    <?php foreach ($logs as $log) { ?>
                        <li><?= cpanelInstallerEscape((string) $log) ?></li>
                    <?php } ?>
                </ul>
            </section>
        <?php } elseif ($isInstalled) { ?>
            <section>
                <div class="notice success">This application is already configured. The installer will not change its <code>.env</code> or database.</div>
                <p class="help">For future releases, preserve the production environment file and all files in <code>storage/</code>.</p>
            </section>
        <?php } else { ?>
            <?php if ($errorMessage !== null) { ?>
                <div class="notice error"><?= cpanelInstallerEscape($errorMessage) ?></div>
            <?php } ?>

            <?php if ($logs !== []) { ?>
                <section aria-live="polite">
                    <h2><?= $installationSucceeded ? 'Setup complete' : 'Setup progress' ?></h2>
                    <ul class="logs">
                        <?php foreach ($logs as $log) { ?>
                            <li><?= cpanelInstallerEscape((string) $log) ?></li>
                        <?php } ?>
                    </ul>
                </section>
            <?php } ?>

            <?php if (! $requirementsPassed) { ?>
                <div class="notice error">The hosting account is missing required runtime support: <?= cpanelInstallerEscape(implode(', ', $missingRequirements)) ?>. Enable these in cPanel’s PHP Selector before setup.</div>
            <?php } ?>

            <form method="post" action="install.php" autocomplete="off">
                <input type="hidden" name="_token" value="<?= cpanelInstallerEscape($csrfToken) ?>">
                <section>
                    <h2>One-time deployment key</h2>
                    <label for="setup_key">Setup key
                        <input id="setup_key" name="setup_key" type="password" minlength="32" maxlength="128" autocomplete="off" required>
                    </label>
                    <p class="help">The key is printed once by the local packaging script. It is not stored in this ZIP.</p>
                </section>

                <section>
                    <h2><?= $isRetry ? 'Correct database details' : 'Site and database' ?></h2>
                    <?php if ($isRetry) { ?>
                        <div class="notice info">Enter the database credentials again. The installer will test them and, when it can verify that this incomplete setup created <code>.env</code>, update only its <code>DB_*</code> settings. Other environment values and the application key are preserved.</div>
                    <?php } else { ?>
                        <label for="site_url">Site URL
                            <input id="site_url" name="site_url" type="url" placeholder="https://example.com" value="<?= cpanelInstallerEscape((string) ($formValues['site_url'] ?? '')) ?>" required>
                        </label>
                    <?php } ?>
                    <div class="grid">
                        <label for="database_host">Database host
                            <input id="database_host" name="database_host" type="text" value="<?= cpanelInstallerEscape((string) ($formValues['database_host'] ?? 'localhost')) ?>" maxlength="255" required>
                        </label>
                        <label for="database_port">Database port
                            <input id="database_port" name="database_port" type="number" value="<?= cpanelInstallerEscape((string) ($formValues['database_port'] ?? '3306')) ?>" min="1" max="65535" required>
                        </label>
                    </div>
                    <div class="grid">
                        <label for="database_name">Database name
                            <input id="database_name" name="database_name" type="text" value="<?= cpanelInstallerEscape((string) ($formValues['database_name'] ?? '')) ?>" maxlength="64" required>
                        </label>
                        <label for="database_username">Database username
                            <input id="database_username" name="database_username" type="text" value="<?= cpanelInstallerEscape((string) ($formValues['database_username'] ?? '')) ?>" maxlength="64" required>
                        </label>
                    </div>
                    <label for="database_password">Database password
                        <input id="database_password" name="database_password" type="password" maxlength="255" autocomplete="new-password" required>
                    </label>
                    <p class="help">Create the database and assign its user in cPanel first. A fresh setup requires an empty database; a retry continues migrations in the selected database. Credentials are accepted over HTTPS only.</p>
                </section>

                <section>
                    <h2>Initial administrator</h2>
                    <div class="grid">
                        <label for="admin_name">Name
                            <input id="admin_name" name="admin_name" type="text" value="<?= cpanelInstallerEscape((string) ($formValues['admin_name'] ?? '')) ?>" maxlength="190" autocomplete="name" required>
                        </label>
                        <label for="admin_email">Email address
                            <input id="admin_email" name="admin_email" type="email" value="<?= cpanelInstallerEscape((string) ($formValues['admin_email'] ?? '')) ?>" maxlength="255" autocomplete="email" required>
                        </label>
                    </div>
                    <div class="grid">
                        <label for="admin_password">Password
                            <input id="admin_password" name="admin_password" type="password" minlength="12" maxlength="255" autocomplete="new-password" required>
                            <small>Use at least 12 characters.</small>
                        </label>
                        <label for="admin_password_confirmation">Confirm password
                            <input id="admin_password_confirmation" name="admin_password_confirmation" type="password" minlength="12" maxlength="255" autocomplete="new-password" required>
                        </label>
                    </div>
                    <button type="submit" <?= $requirementsPassed ? '' : 'disabled' ?>>Check database and install</button>
                </section>
            </form>
        <?php } ?>
    </main>
    </body>
    </html>
    <?php
    exit;
}

$projectRoot = cpanelInstallerProjectRoot();

if ($projectRoot === null) {
    http_response_code(404);
    exit('Installer unavailable.');
}

session_name('kwings_cpanel_setup');
session_set_cookie_params([
    'lifetime' => 0,
    'path' => '/',
    'secure' => cpanelInstallerIsHttps(),
    'httponly' => true,
    'samesite' => 'Strict',
]);
if (! session_start()) {
    http_response_code(500);
    exit('Setup cannot continue because PHP sessions are unavailable. Enable writable PHP sessions in cPanel.');
}

$csrfToken = $_SESSION['csrf_token'] ??= bin2hex(random_bytes(32));
$keyPath = $projectRoot.'/deployment/setup-key.sha256';
$environmentPath = $projectRoot.'/.env';
$inProgressPath = $projectRoot.'/.cpanel-installing';
$installedPath = $projectRoot.'/deployment/installed.lock';
$errorMessage = null;
$logs = [];
$formValues = [];
$installationSucceeded = false;
$setupStage = 'request validation';
$migrationOutput = '';
$isRetry = is_file($environmentPath) && is_file($inProgressPath) && ! is_file($installedPath);
$isInstalled = is_file($installedPath) || (file_exists($environmentPath) && ! $isRetry);

if ($isInstalled) {
    @unlink($keyPath);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST' && ! $isInstalled) {
    $providedCsrfToken = (string) ($_POST['_token'] ?? '');

    if (! hash_equals($csrfToken, $providedCsrfToken)) {
        $errorMessage = 'Your setup form expired. Reload this page and submit it again.';
    } elseif ((int) ($_SESSION['key_attempts'] ?? 0) >= 5) {
        $errorMessage = 'Too many setup key attempts in this browser session. Start a new private browser session and retry.';
    } elseif (! cpanelInstallerIsHttps()) {
        $errorMessage = 'Enable HTTPS for this domain before sending setup credentials.';
    } elseif (! is_file($keyPath)) {
        $errorMessage = 'The setup key is no longer available. Generate a fresh deployment package before installation.';
    } else {
        $providedKey = trim((string) ($_POST['setup_key'] ?? ''));
        $storedHash = strtolower(trim((string) @file_get_contents($keyPath)));
        $providedHash = hash('sha256', $providedKey);

        if ($providedKey === '' || ! preg_match('/^[a-f0-9]{64}$/', $storedHash) || ! hash_equals($storedHash, $providedHash)) {
            $_SESSION['key_attempts'] = (int) ($_SESSION['key_attempts'] ?? 0) + 1;
            $errorMessage = 'The setup key is invalid.';
        } else {
            $_SESSION['key_attempts'] = 0;
            session_regenerate_id(true);
            $csrfToken = $_SESSION['csrf_token'] = bin2hex(random_bytes(32));
            @set_time_limit(300);
            ignore_user_abort(true);

            $requirementsMissing = [];

            if (PHP_VERSION_ID < 80300) {
                $requirementsMissing[] = 'PHP 8.3 or newer';
            }

            foreach (['pdo_mysql', 'mbstring', 'openssl', 'fileinfo', 'xml', 'ctype', 'curl', 'tokenizer'] as $extension) {
                if (! extension_loaded($extension)) {
                    $requirementsMissing[] = $extension;
                }
            }

            if ($requirementsMissing !== []) {
                $errorMessage = 'Enable the required PHP runtime support in cPanel: '.implode(', ', $requirementsMissing).'.';
            } elseif (! cpanelInstallerIsHttps()) {
                $errorMessage = 'Enable HTTPS for this domain before sending setup credentials.';
            } else {
                $siteUrl = trim((string) ($_POST['site_url'] ?? ''));
                $databaseHost = trim((string) ($_POST['database_host'] ?? ''));
                $databasePort = trim((string) ($_POST['database_port'] ?? '3306'));
                $databaseName = trim((string) ($_POST['database_name'] ?? ''));
                $databaseUsername = trim((string) ($_POST['database_username'] ?? ''));
                $databasePassword = (string) ($_POST['database_password'] ?? '');
                $adminName = trim((string) ($_POST['admin_name'] ?? ''));
                $adminEmail = trim((string) ($_POST['admin_email'] ?? ''));
                $adminPassword = (string) ($_POST['admin_password'] ?? '');
                $adminPasswordConfirmation = (string) ($_POST['admin_password_confirmation'] ?? '');
                $isRetry = is_file($environmentPath) && is_file($inProgressPath) && ! is_file($installedPath);
                $formValues = [
                    'site_url' => $siteUrl,
                    'database_host' => $databaseHost,
                    'database_port' => $databasePort,
                    'database_name' => $databaseName,
                    'database_username' => $databaseUsername,
                    'admin_name' => $adminName,
                    'admin_email' => $adminEmail,
                ];

                if ($adminName === '' || mb_strlen($adminName) > 190 || filter_var($adminEmail, FILTER_VALIDATE_EMAIL) === false || mb_strlen($adminEmail) > 255) {
                    $errorMessage = 'Enter a valid administrator name and email address.';
                } elseif (strlen($adminPassword) < 12 || strlen($adminPassword) > 255 || $adminPassword !== $adminPasswordConfirmation) {
                    $errorMessage = 'The administrator password must be at least 12 characters and both password fields must match.';
                } elseif (! $isRetry && (! filter_var($siteUrl, FILTER_VALIDATE_URL) || strtolower((string) parse_url($siteUrl, PHP_URL_SCHEME)) !== 'https' || parse_url($siteUrl, PHP_URL_HOST) === false || parse_url($siteUrl, PHP_URL_PATH) !== null && parse_url($siteUrl, PHP_URL_PATH) !== '/')) {
                    $errorMessage = 'Enter the public HTTPS site URL, such as https://example.com.';
                } elseif (! preg_match('/^[a-z0-9.-]{1,255}$/i', $databaseHost) || ! ctype_digit($databasePort) || (int) $databasePort < 1 || (int) $databasePort > 65535 || ! preg_match('/^[a-z0-9_$-]{1,64}$/i', $databaseName) || ! preg_match('/^[a-z0-9_$-]{1,64}$/i', $databaseUsername) || $databasePassword === '' || strlen($databasePassword) > 255 || str_contains($databasePassword, "\0")) {
                    $errorMessage = 'Enter a valid MySQL host, port, database, username, and password.';
                } else {
                    try {
                        $setupStage = 'database connection';
                        $dsn = sprintf('mysql:host=%s;port=%d;dbname=%s;charset=utf8mb4', $databaseHost, (int) $databasePort, $databaseName);
                        $pdo = new PDO($dsn, $databaseUsername, $databasePassword, [
                            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
                            PDO::ATTR_TIMEOUT => 10,
                        ]);
                        $logs[] = 'Database connection succeeded.';

                        if (! $isRetry) {
                            $setupStage = 'database inspection';
                            $tableCount = (int) $pdo->query('SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = DATABASE()')->fetchColumn();

                            if ($tableCount > 0) {
                                throw new DomainException('non_empty_database');
                            }
                        }

                        $setupStage = 'application folder permissions';
                        $directories = [
                            $projectRoot,
                            $projectRoot.'/deployment',
                            $projectRoot.'/bootstrap/cache',
                            $projectRoot.'/storage',
                            $projectRoot.'/storage/app/public',
                            $projectRoot.'/storage/framework/cache/data',
                            $projectRoot.'/storage/framework/cache/locks',
                            $projectRoot.'/storage/framework/sessions',
                            $projectRoot.'/storage/framework/views',
                            $projectRoot.'/storage/logs',
                        ];

                        foreach ($directories as $directory) {
                            if (! is_dir($directory) && ! @mkdir($directory, 0775, true) && ! is_dir($directory)) {
                                throw new RuntimeException('directory_setup_failed');
                            }
                        }

                        foreach ($directories as $directory) {
                            if (! is_writable($directory)) {
                                throw new RuntimeException('directory_permissions_failed');
                            }
                        }

                        if (! $isRetry) {
                            $marker = @fopen($inProgressPath, 'x');

                            if ($marker === false) {
                                throw new RuntimeException('install_marker_failed');
                            }

                            fwrite($marker, "cPanel installer started\n");
                            fclose($marker);

                            $setupStage = 'production environment creation';
                            $environmentContents = cpanelInstallerEnvironmentContents(
                                $siteUrl,
                                'base64:'.base64_encode(random_bytes(32)),
                                $databaseHost,
                                (string) (int) $databasePort,
                                $databaseName,
                                $databaseUsername,
                                $databasePassword,
                            );
                            $environmentHandle = @fopen($environmentPath, 'x');

                            if ($environmentHandle === false) {
                                throw new RuntimeException('environment_already_exists');
                            }

                            $bytesWritten = fwrite($environmentHandle, $environmentContents);
                            fflush($environmentHandle);
                            fclose($environmentHandle);
                            @chmod($environmentPath, 0600);

                            if ($bytesWritten !== strlen($environmentContents) || ! cpanelInstallerWriteEnvironmentOwnership($projectRoot, [hash('sha256', $environmentContents)])) {
                                throw new RuntimeException('environment_ownership_record_failed');
                            }

                            $logs[] = 'Production environment file created without replacing an existing file.';
                        } else {
                            if (! cpanelInstallerIsInstallerEnvironment($projectRoot)) {
                                throw new DomainException('environment_not_installer_owned');
                            }

                            $setupStage = 'production database settings update';
                            cpanelInstallerUpdateDatabaseEnvironment(
                                $projectRoot,
                                $databaseHost,
                                (string) (int) $databasePort,
                                $databaseName,
                                $databaseUsername,
                                $databasePassword,
                            );
                            $logs[] = 'The submitted database credentials were tested; only the incomplete installer-created DB_* settings were updated.';
                        }

                        $setupStage = 'Laravel application bootstrap';
                        require_once $projectRoot.'/vendor/autoload.php';
                        $application = require $projectRoot.'/bootstrap/app.php';
                        $consoleKernel = $application->make(ConsoleKernel::class);
                        $consoleKernel->bootstrap();

                        $setupStage = 'Laravel database migrations';
                        $migrationBuffer = new BufferedOutput;
                        $migrationStatus = $consoleKernel->call('migrate', ['--force' => true], $migrationBuffer);
                        $migrationOutput = trim($migrationBuffer->fetch());

                        if ($migrationStatus !== 0) {
                            throw new RuntimeException($migrationOutput !== '' ? $migrationOutput : 'Laravel migrate returned a nonzero status: '.$migrationStatus);
                        }

                        $logs[] = 'Laravel database migrations completed.';

                        $setupStage = 'initial administrator setup';
                        $existingAdministrator = User::query()->where('email', $adminEmail)->first();

                        if ($existingAdministrator !== null) {
                            if (! $existingAdministrator->isAdmin()) {
                                throw new DomainException('existing_email_not_admin');
                            }

                            $logs[] = 'The matching administrator account was preserved.';
                        } else {
                            $administrator = new User;
                            $administrator->name = $adminName;
                            $administrator->email = $adminEmail;
                            $administrator->password = Hash::make($adminPassword);
                            $administrator->role = UserRole::SUPERADMIN;
                            $administrator->save();
                            $logs[] = 'Initial SUPERADMIN account created.';
                        }

                        $setupStage = 'public storage setup';
                        $publicStoragePath = __DIR__.'/storage';
                        $storageTargetPath = $projectRoot.'/storage/app/public';

                        if (! is_dir($storageTargetPath)) {
                            @mkdir($storageTargetPath, 0775, true);
                        }

                        if (is_link($publicStoragePath) || file_exists($publicStoragePath)) {
                            $logs[] = 'Existing public storage path preserved.';
                        } elseif (function_exists('symlink') && @symlink($storageTargetPath, $publicStoragePath)) {
                            $logs[] = 'Public storage link created.';
                        } else {
                            $logs[] = 'Warning: cPanel did not allow a public storage symlink. Create public/storage -> storage/app/public in File Manager before uploads.';
                        }

                        $setupStage = 'installation finalization';

                        if (@file_put_contents($installedPath, "installed\n", LOCK_EX) === false) {
                            throw new RuntimeException('install_lock_failed');
                        }

                        @unlink($inProgressPath);
                        @unlink($projectRoot.'/.cpanel-installing-env.sha256');
                        @unlink($keyPath);
                        $logs[] = 'One-time setup key invalidated.';
                        $logs[] = 'Setup finished. Sign in at /login with the administrator credentials you entered.';
                        $installationSucceeded = true;
                        $isInstalled = true;
                    } catch (DomainException $exception) {
                        $errorMessage = match ($exception->getMessage()) {
                            'non_empty_database' => 'The database connection worked, but this database already contains tables. Select an empty database so setup cannot alter existing customer data.',
                            'existing_email_not_admin' => 'That email already belongs to a non-administrator account. Choose a different initial administrator email; no existing account was changed.',
                            'environment_not_installer_owned' => 'The submitted database connection succeeded, but this .env could not be verified as a file created by the interrupted installer. It was left unchanged. Update the private .env DB_HOST, DB_PORT, DB_DATABASE, DB_USERNAME, and DB_PASSWORD values in cPanel File Manager, then retry here.',
                            default => 'Setup could not continue. Check the database and folder permissions, then try again.',
                        };
                    } catch (Throwable $exception) {
                        $diagnostic = cpanelInstallerFormatException(
                            $exception,
                            $setupStage,
                            array_merge(
                                [$providedKey, $databasePassword, $adminPassword, $adminPasswordConfirmation, $databaseUsername, $databaseName, $adminEmail, $adminName],
                                cpanelInstallerEnvironmentSecrets($environmentPath),
                            ),
                        );

                        $errorMessage = 'Setup stopped at '.$setupStage.". Technical details follow with submitted secrets redacted:\n".$diagnostic;
                    }
                }
            }
        }
    }
}

cpanelInstallerRender($projectRoot, $errorMessage, $logs, $installationSucceeded, $csrfToken, $formValues);
