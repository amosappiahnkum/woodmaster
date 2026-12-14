<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">

    <title>{{ config('app.name', 'SMART HR') }}</title>

    <link href="https://fonts.googleapis.com/css2?family=Nunito:wght@400;600;700&display=swap" rel="stylesheet">
    @viteReactRefresh
    @vite(['resources/sass/app.scss', 'resources/css/app.css', 'resources/js/app.jsx'])
</head>
<body class="antialiased">
@auth
    <div id="root"></div>
    <div id="portal"></div>
@endauth
</body>
</html>
