@extends('layouts.login')
@section('title', 'New password')
@section('heading', 'Choose a new password')

{{-- Fortify passes $request: the token is in the URL, the email in the query string. --}}
@section('content')
    <form method="POST" action="{{ route('password.update') }}">
        @csrf
        <input type="hidden" name="token" value="{{ $request->route('token') }}">
        <x-auth.field name="email" label="E-mail address" type="email" :value="old('email', $request->email)" required autocomplete="email" autofocus/>
        <x-auth.field name="password" label="New password" type="password" required autocomplete="new-password"/>
        <x-auth.field name="password_confirmation" label="Repeat the new password" type="password" required autocomplete="new-password"/>
        <x-auth.button>{{ __('Save the new password') }}</x-auth.button>
        <a href="/" class="mt-4 block text-center text-sm text-accent hover:underline">{{ __('Back to sign in') }}</a>
    </form>
@endsection
