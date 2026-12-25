<?php

namespace App\Http\Controllers;

use App\Support\DbSafe;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Throwable;

class SystemMigrationController extends Controller
{
    public function run(Request $request): Response
    {
        $configured = (string) env('MIGRATION_SECRET_TOKEN');
        $provided = (string) $request->query('token');
        abort_unless($configured !== '' && $provided !== '' && hash_equals($configured, $provided), 403);
        $started = microtime(true);
        $status = 'SUCCESS';
        $output = '';
        $error = null;
        $pending = [];
        try {
            $repository = app('migration.repository');
            $repository->setSource(null);
            if (! $repository->repositoryExists()) {
                $installStatus = Artisan::call('migrate:install');
                if ($installStatus !== 0) {
                    throw new \RuntimeException('Migration repository setup failed.');
                }
            }
            $ran = $repository->getRan();
            $files = app('migrator')->getMigrationFiles(database_path('migrations'));
            $pending = array_values(array_diff(array_keys($files), $ran));
            if ($pending) {
                $migrationStatus = Artisan::call('migrate', ['--force' => true]);
                if ($migrationStatus !== 0) {
                    throw new \RuntimeException('Migration command failed.');
                }
                $output = 'Migrations completed successfully.';
            } else {
                $output = 'No pending migrations were found.';
            }
        } catch (Throwable $exception) {
            report($exception);
            $status = 'FAILED';
            $output = 'Migration failed. Review the private Laravel log and confirm the database user has the required schema privileges.';
        }
        $ranAfter = [];
        try {
            $ranAfter = DB::table('migrations')->orderBy('batch')->orderBy('migration')->pluck('migration')->all();
        } catch (Throwable) {
        }

        return response()->view('system.migrations', [
            'status' => $status, 'output' => $output, 'error' => $error, 'pending' => $pending, 'executed' => $ranAfter,
            'seconds' => number_format(microtime(true) - $started, 3), 'connection' => config('database.default'),
            'database' => config('database.connections.'.config('database.default').'.database'), 'driver' => config('database.connections.'.config('database.default').'.driver'),
            'tablesExist' => DbSafe::call(fn () => Schema::hasTable('migrations'), false),
        ]);
    }
}
