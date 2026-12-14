@extends('layouts.login')
@section('content')
    <form method="POST" action="{{ route('login') }}">
        @csrf
        <div class="auth-input-group mb-2 flex">
            <label for="username" class="sr-only">Username</label>
            <span class="auth-addon"><i class="fa fa-user"></i></span>
            <input id="username" placeholder="Enter your username" type="text" class="auth-input"
                   name="username" value="{{ old('username') }}" required autocomplete="username" autofocus>
        </div>

        <div class="auth-input-group mb-2 flex">
            <label for="password" class="sr-only">Password</label>
            <span class="auth-addon"><i class="fa fa-lock" style="font-size: 22px"></i></span>
            <input id="password" placeholder="Enter your password" type="password" class="auth-input"
                   name="password" required autocomplete="current-password">
        </div>

        <div class="mt-6 mb-4.5 flex items-center gap-2 text-left">
            <input type="checkbox" class="size-4" name="remember" id="remember" {{ old('remember') ? 'checked' : '' }}>
            <label class="mb-0" for="remember">{{ __('Remember Me') }}</label>
        </div>

        <button type="submit" class="auth-button btn btn-primary mb-4 w-full px-4 py-2 uppercase">
            {{ __('Login') }}
        </button>
    </form>
@endsection
