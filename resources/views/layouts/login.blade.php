<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <meta name="csrf-token" content="{{ csrf_token() }}">
    <title>@yield('title', 'Sign in') · {{ config('app.name', 'WoodMaster') }}</title>
    <link rel="icon" href="/favicon.svg" type="image/svg+xml">
    @vite(['resources/css/app.css'])
</head>
<body class="bg-canvas">
<div class="flex min-h-screen flex-col md:flex-row">
    {{-- The end of a sawn log: its growth rings, drawn (public/images/end-grain.svg). --}}
    <aside class="relative h-28 shrink-0 overflow-hidden bg-[#c8955d] bg-cover bg-[position:33%_68%] md:h-auto md:bg-center md:w-[44%] lg:w-1/2"
           style="background-image: url('{{ asset('images/end-grain.svg') }}')">
        <div class="absolute inset-0 hidden bg-gradient-to-t from-[#2b1a0e]/70 via-[#2b1a0e]/10 to-transparent md:block"></div>
        <div class="absolute inset-x-0 bottom-0 hidden p-10 text-white md:block lg:p-14">
            <p class="text-2xl leading-snug font-semibold tracking-tight lg:text-[28px]">Every log, every sheet,<br>on record.</p>
            <p class="mt-3 max-w-sm text-sm text-white/80">Pallets, logs and veneer sheets, recorded as they are measured.</p>
        </div>
    </aside>

    <main class="flex flex-1 flex-col items-center px-4 py-10 md:justify-center">
        <div class="w-full max-w-[380px]">
            <img class="mb-8 h-9 w-auto" alt="WoodMaster" src="{{ asset('images/logo.png') }}"/>

            <h1 class="text-xl font-semibold tracking-tight">@yield('heading')</h1>
            @hasSection('intro')
                <p class="mt-1 text-sm text-muted">@yield('intro')</p>
            @endif

            @if ($errors->any())
                <div class="mt-5 rounded-md border border-red-200 bg-red-50 px-3.5 py-2.5 text-sm text-red-800" role="alert">
                    @foreach ($errors->all() as $message)
                        <p>{{ $message }}</p>
                    @endforeach
                </div>
            @endif

            @if (session('status'))
                <div class="mt-5 rounded-md border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-800" role="status">
                    {{ session('status') }}
                </div>
            @endif

            <div class="mt-7">
                @yield('content')
            </div>

            <p class="mt-10 text-xs text-stone-400">WoodMaster &copy; {{ date('Y') }} · Powered by TechLineAfrica</p>
        </div>
    </main>
</div>
</body>
</html>
