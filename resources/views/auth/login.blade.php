@extends('layouts.login')
@section('heading', 'Sign in')
@section('intro', 'Use the username and password you were given.')

@section('content')
    <form method="POST" action="{{ route('login') }}">
        @csrf
        <x-auth.field name="username" label="Username" :value="old('username')" required autocomplete="username" autofocus/>
        <x-auth.field name="password" label="Password" type="password" required autocomplete="current-password"/>

        <label class="mb-6 flex items-center gap-2 text-sm text-stone-600">
            <input type="checkbox" class="size-4 accent-accent" name="remember" {{ old('remember') ? 'checked' : '' }}>
            {{ __('Remember me') }}
        </label>

        <x-auth.button>{{ __('Sign in') }}</x-auth.button>
    </form>
@endsection
