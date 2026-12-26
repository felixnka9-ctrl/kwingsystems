<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
    <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <meta name="csrf-token" content="{{ csrf_token() }}">

        <title inertia>{{ config('app.name', 'Laravel') }}</title>

        <style>
            #kwings-boot-loader {
                position: fixed;
                inset: 0;
                z-index: 9999;
                display: grid;
                place-content: center;
                justify-items: center;
                gap: 18px;
                background: #121a2d;
                color: #e6e0da;
                font-family: system-ui, sans-serif;
            }
            #kwings-boot-loader img {
                width: 128px;
                height: 118px;
                object-fit: contain;
            }
            #kwings-boot-loader span {
                font-size: 12px;
                letter-spacing: 0.18em;
                text-transform: uppercase;
            }
        </style>
        <noscript><style>#kwings-boot-loader { display: none; }</style></noscript>

        <!-- Kwing Systems typography -->
        <link rel="preconnect" href="https://fonts.googleapis.com">
        <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
        <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Nova+Mono&family=Orbitron:wght@400;700;900&family=Oswald:wght@400;500;600;700&family=Playfair+Display:wght@400;500;600;700&family=Syne:wght@700;800&display=swap" rel="stylesheet">

        <!-- Scripts -->
        @routes
        @viteReactRefresh
        @vite(['resources/css/app.css', 'resources/js/app.tsx'])
        @inertiaHead
    </head>
    <body class="font-sans antialiased">
        <div id="kwings-boot-loader" role="status" aria-label="Loading Kwing Systems">
            <img src="{{ asset('building-loader.svg') }}" alt="" aria-hidden="true">
            <span>Loading Kwing Systems</span>
        </div>
        @inertia
    </body>
</html>
