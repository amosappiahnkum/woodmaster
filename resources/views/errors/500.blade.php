@extends('errors::minimal')

{{-- Shown when the server or its database has a problem (never the technical details). --}}
@section('title', __('Server Error'))
@section('code', '500')
@section('message', __('WoodMaster is not available right now. Wait a moment, then reload the page.'))
