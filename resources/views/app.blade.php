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
            #kwings-boot-loader svg {
                width: 64px;
                height: 64px;
                stroke: #d2b896;
                stroke-width: 1.5;
                stroke-linecap: round;
                stroke-linejoin: round;
                stroke-dasharray: 100;
                animation: kwings-boot-draw 2s ease-in-out infinite;
            }
            #kwings-boot-loader span {
                font-size: 12px;
                letter-spacing: 0.18em;
                text-transform: uppercase;
            }
            @keyframes kwings-boot-draw {
                0%, 100% { stroke-dashoffset: 0; opacity: 1; }
                45% { stroke-dashoffset: 100; opacity: 0.55; }
                80% { stroke-dashoffset: 0; opacity: 1; }
            }
            @media (prefers-reduced-motion: reduce) {
                #kwings-boot-loader svg { animation: none; }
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
            <svg viewBox="0 0 40 40" fill="none" aria-hidden="true">
                <path d="M5 33V17L20 6l15 11v16H5Z" />
                <path d="M12 33V20l8-6 8 6v13M20 14v19M5 25h30" />
            </svg>
            <span>Loading Kwing Systems</span>
        </div>
        @inertia
    </body>
</html>
