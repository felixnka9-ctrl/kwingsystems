<!doctype html>
<html lang="en">
<head>
    <meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
    <title>Migration runner | Kwing Systems</title>
    <style>
        :root{font-family:Inter,ui-sans-serif,system-ui,sans-serif;color:#1f2c3d;background:#f5f3f0}body{margin:0;padding:32px}.wrap{max-width:1100px;margin:auto}.card{background:#fff;border:1px solid #e6e0da;border-radius:16px;padding:24px;margin:18px 0;box-shadow:0 5px 18px #121a2d0d}.status{font-weight:800;color:{{ $status === 'SUCCESS' ? '#166534' : '#991b1b' }}}.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:12px}.metric{background:#f7f5ef;border-radius:12px;padding:14px}.label{font-size:11px;text-transform:uppercase;letter-spacing:.12em;color:#a19991}.value{font-weight:700;margin-top:5px;word-break:break-word}pre{white-space:pre-wrap;background:#121a2d;color:#f5f3f0;padding:18px;border-radius:12px;overflow:auto;line-height:1.55}.ok{color:#166534}.fail{color:#991b1b}li{margin:6px 0}h1,h2{font-family:Georgia,serif;color:#121a2d}
    </style>
</head>
<body><main class="wrap">
    <h1>Kwings MySQL migration runner</h1>
    <p>Browser-triggered migration status for local Laragon and cPanel verification.</p>
    <section class="card"><h2>Run result: <span class="status">{{ $status }}</span></h2><div class="grid">
        <div class="metric"><div class="label">Connection</div><div class="value">{{ $connection }}</div></div>
        <div class="metric"><div class="label">Driver</div><div class="value">{{ $driver }}</div></div>
        <div class="metric"><div class="label">Database</div><div class="value">{{ $database ?: 'not configured' }}</div></div>
        <div class="metric"><div class="label">Execution time</div><div class="value">{{ $seconds }}s</div></div>
    </div></section>
    <section class="card"><h2>Pending before run</h2>@if($pending)<ul>@foreach($pending as $migration)<li>{{ $migration }}</li>@endforeach</ul>@else<p class="ok">No pending migrations were detected before the run.</p>@endif</section>
    <section class="card"><h2>Executed migrations</h2>@if($executed)<ul>@foreach($executed as $migration)<li>{{ $migration }}</li>@endforeach</ul>@else<p>No migration records were available.</p>@endif</section>
    <section class="card"><h2>Full Artisan output</h2><pre>{{ $output }}</pre>@if($error)<h2 class="fail">Exception details</h2><pre>{{ $error }}</pre>@endif</section>
</main></body></html>
