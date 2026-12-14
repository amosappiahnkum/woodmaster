@extends('layouts.login')

@section('content')
    <form method="POST" action="{{ route('password.email') }}">
        @csrf

        <div class="mb-4 text-left">
            <label for="email">{{ __('E-Mail Address') }}</label>
            <input placeholder="Enter your email address" id="email" type="email" class="auth-input"
                   name="email" value="{{ old('email') }}" required autocomplete="email" autofocus>
        </div>

        <button type="submit" class="auth-button btn btn-primary mb-2 w-full px-4 py-2">
            {{ __('Send Password Reset Link') }}
        </button>

        <a href="/">{{ __('Login Here') }}</a>
    </form>
@endsection
