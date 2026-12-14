@extends('layouts.login')

{{-- Fortify passes $request: the token is in the URL, the email in the query string. --}}
@section('content')
    <form method="POST" action="{{ route('password.update') }}">
        @csrf
        <input type="hidden" name="token" value="{{ $request->route('token') }}">

        <div class="mb-4 text-left">
            <label for="email">{{ __('E-Mail Address') }}</label>
            <input id="email" type="email" class="auth-input" name="email"
                   value="{{ old('email', $request->email) }}" required autocomplete="email" autofocus>
        </div>

        <div class="mb-4 text-left">
            <label for="password">{{ __('Password') }}</label>
            <input id="password" type="password" class="auth-input" name="password" required autocomplete="new-password">
        </div>

        <div class="mb-4 text-left">
            <label for="password-confirm">{{ __('Confirm Password') }}</label>
            <input id="password-confirm" type="password" class="auth-input" name="password_confirmation" required
                   autocomplete="new-password">
        </div>

        <button type="submit" class="auth-button btn btn-primary mb-2 w-full px-4 py-2">
            {{ __('Reset Password') }}
        </button>

        <a href="/">{{ __('Login Here') }}</a>
    </form>
@endsection
