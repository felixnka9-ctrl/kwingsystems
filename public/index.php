<?php

use Illuminate\Foundation\Application;
use Illuminate\Http\Request;

define('LARAVEL_START', microtime(true));

$applicationRoot = dirname(__DIR__);

if (! is_file($applicationRoot.'/vendor/autoload.php')) {
    $applicationRoot = dirname(__DIR__).DIRECTORY_SEPARATOR.'kwings-app';
}

$setupKeyPath = $applicationRoot.'/deployment/setup-key.sha256';
$installedLockPath = $applicationRoot.'/deployment/installed.lock';

if (is_file($setupKeyPath) && ! is_file($installedLockPath)) {
    header('Location: /install.php', true, 302);
    exit;
}

if (! is_file($applicationRoot.'/vendor/autoload.php') || ! is_file($applicationRoot.'/bootstrap/app.php')) {
    http_response_code(500);
    exit('The application could not be started.');
}

// Determine if the application is in maintenance mode...
if (file_exists($maintenance = $applicationRoot.'/storage/framework/maintenance.php')) {
    require $maintenance;
}

// Register the Composer autoloader...
require $applicationRoot.'/vendor/autoload.php';

// Bootstrap Laravel and handle the request...
/** @var Application $app */
$app = require_once $applicationRoot.'/bootstrap/app.php';

$app->handleRequest(Request::capture());
