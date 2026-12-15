@extends('layouts.login')
@section('title', 'Reset password')
@section('heading', 'Reset your password')
@section('intro', 'We will e-mail you a link to choose a new password.')

@section('content')
    <form method="POST" action="{{ route('password.email') }}">
        @csrf
        <x-auth.field name="email" label="E-mail address" type="email" :value="old('email')" required autocomplete="email" autofocus/>
        <x-auth.button>{{ __('Send the reset link') }}</x-auth.button>
        <a href="/" class="mt-4 block text-center text-sm text-accent hover:underline">{{ __('Back to sign in') }}</a>
    </form>
@endsection
