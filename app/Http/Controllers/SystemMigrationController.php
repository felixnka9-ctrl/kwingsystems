<?php
namespace App\Http\Controllers;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Throwable;
class SystemMigrationController extends Controller
{
    public function run(Request $request)
    {
        $configured = (string) env('MIGRATION_SECRET_TOKEN');
        $provided = (string) $request->query('token');
        abort_unless($configured !== '' && $provided !== '' && hash_equals($configured, $provided), 403);
        $started = microtime(true); $status = 'SUCCESS'; $output = ''; $error = null; $pending = [];
        try {
            $repository = app('migration.repository');
            $repository->setSource(null);
            if (! $repository->repositoryExists()) {
                Artisan::call('migrate:install');
                $output .= Artisan::output();
            }
            $ran = $repository->getRan();
            $files = app('migrator')->getMigrationFiles(database_path('migrations'));
            $pending = array_values(array_diff(array_keys($files), $ran));
            if ($pending) { Artisan::call('migrate', ['--force' => true]); $output = Artisan::output(); }
            else { $output = "No pending migrations were found.\n"; }
        } catch (Throwable $exception) {
            $status = 'FAILED'; $error = $exception;
            $output .= $exception->getMessage()."\n\n".$exception->getTraceAsString();
        }
        $ranAfter = [];
        try { $ranAfter = DB::table('migrations')->orderBy('batch')->orderBy('migration')->pluck('migration')->all(); } catch (Throwable) { }
        return response()->view('system.migrations', [
            'status'=>$status,'output'=>$output,'error'=>$error,'pending'=>$pending,'executed'=>$ranAfter,
            'seconds'=>number_format(microtime(true)-$started, 3),'connection'=>config('database.default'),
            'database'=>config('database.connections.'.config('database.default').'.database'),'driver'=>config('database.connections.'.config('database.default').'.driver'),
            'tablesExist'=>\App\Support\DbSafe::call(fn () => Schema::hasTable('migrations'), false),
        ]);
    }
}
