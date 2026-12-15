@extends('errors::minimal')

@section('title', __('Too many attempts. Wait a minute, then try again.'))
@section('code', '429')
@section('message', __('Too many attempts. Wait a minute, then try again.'))
