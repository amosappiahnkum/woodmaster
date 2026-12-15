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
<main class="flex min-h-screen flex-col items-center justify-center px-4 py-10">
    <img class="mb-8 h-9 w-auto" alt="WoodMaster" src="{{ asset('images/logo.png') }}"/>

    <div class="w-full max-w-[380px] rounded-lg border border-line bg-white p-7">
        <h1 class="text-lg font-semibold tracking-tight">@yield('heading')</h1>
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

        <div class="mt-6">
            @yield('content')
        </div>
    </div>

    <p class="mt-8 text-xs text-stone-400">WoodMaster &copy; {{ date('Y') }} · Powered by TechLineAfrica</p>
</main>
</body>
</html>
