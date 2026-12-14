<!doctype html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    <!-- CSRF Token -->
    <meta name="csrf-token" content="{{ csrf_token() }}">

    <title>{{ config('app.name', 'WoodMaster') }}</title>

    @vite(['resources/css/app.css'])
    <link href="{{ asset('css/fontawesome.min.css') }}" rel="stylesheet">
    <style>
        /* Shared look of the login forms (formerly Bootstrap form-control-lg / btn-lg). */
        .auth-input {
            display: block;
            width: 100%;
            height: calc(1.5em + 1rem + 2px);
            padding: 0.5rem 1rem;
            font-size: 15px;
            line-height: 1.5;
            color: #495057;
            background: none;
            border: 1px solid #ced4da;
            border-radius: 10px !important;
        }
        .auth-input:focus { outline: 0; box-shadow: none; border-color: #80bdff; }
        .auth-input::placeholder { color: #6c757d; }
        .auth-input-group .auth-input { margin-left: -1px; border-top-left-radius: 0 !important; border-bottom-left-radius: 0 !important; }
        .auth-addon {
            display: flex;
            align-items: center;
            flex: none;
            width: 45px;
            padding-left: 0.75rem;
            color: #3490dc;
            font-size: 15px;
            border: 1px solid #ced4da;
            border-right: 0;
            border-top-left-radius: 10px;
            border-bottom-left-radius: 10px;
        }
        .auth-button {
            border-radius: 10px !important;
            border: none !important;
        }
    </style>
</head>
<body class="bg-white">
<div class="bg-cover bg-center" style="background-image: url({{ asset('/images/login.jpg') }})">
    <main class="relative flex min-h-screen items-center justify-center">
        <div class="absolute top-5 left-1/2 w-full max-w-xl -translate-x-1/2 px-4 text-center">
            @foreach ($errors->all() as $message)
                <div class="auth-alert relative mb-4 rounded bg-[#e3342f] px-5 py-3 pr-12 text-white" role="alert">
                    <button type="button" class="absolute top-0 right-0 px-5 py-3 text-xl leading-none text-white opacity-75 hover:opacity-100"
                            data-dismiss="alert" aria-label="Close">
                        <span aria-hidden="true">&times;</span>
                    </button>
                    <span>{{ $message }}</span>
                </div>
            @endforeach

            @if (session('status'))
                <div class="mb-4 rounded border border-[#c6efd8] bg-[#d7f3e3] px-5 py-3 text-[#1d643b]" role="alert">
                    {{ session('status') }}
                </div>
            @endif
        </div>

        <div class="w-full px-[15px] text-center md:w-1/3">
            <div class="rounded-[10px] bg-white p-6 shadow-[0_.125rem_.25rem_rgba(0,0,0,.075)]">
                <img class="mx-auto" width="200" alt="logo" src="{{ asset('images/logo.png') }}"/>
                <div class="p-5">
                    @yield('content')
                </div>
                <p>WoodMaster &copy; {{ date('Y') }} - Powered by TechLineAfrica</p>
            </div>
        </div>
    </main>
</div>
<script>
    // Close buttons on error messages.
    document.querySelectorAll('[data-dismiss="alert"]').forEach(function (button) {
        button.addEventListener('click', function () { button.closest('.auth-alert').remove(); });
    });
</script>
</body>
</html>
