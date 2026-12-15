<!DOCTYPE html>
<html lang="{{ str_replace('_', '-', app()->getLocale()) }}">
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>@yield('title')</title>
    {{-- Self-contained: an error page must not depend on the built assets. --}}
    <style>
        body { margin: 0; min-height: 100vh; display: grid; place-items: center; background: #f5f5f3; color: #1c1917;
            font: 15px/1.5 "Segoe UI", system-ui, -apple-system, Roboto, Arial, sans-serif; }
        main { max-width: 440px; padding: 24px; text-align: center; }
        .code { font-size: 13px; color: #6b6560; letter-spacing: .04em; }
        h1 { margin: 6px 0 0; font-size: 20px; font-weight: 600; }
        a { display: inline-block; margin-top: 24px; padding: 8px 16px; border: 1px solid #d6d3d1; border-radius: 6px;
            background: #fff; color: #1c1917; text-decoration: none; font-weight: 500; }
        a:hover { border-color: #2f5d4b; color: #2f5d4b; }
    </style>
</head>
<body>
<main>
    <div class="code">@yield('code')</div>
    <h1>@yield('message')</h1>
    <a href="/">@yield('link', 'Go to WoodMaster')</a>
</main>
</body>
</html>
