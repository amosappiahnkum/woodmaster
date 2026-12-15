{{-- A labelled input on the sign-in pages. --}}
@props(['name', 'label', 'type' => 'text'])
<div class="mb-4">
    <label for="{{ $name }}" class="mb-1.5 block text-[13px] font-medium text-stone-700">{{ $label }}</label>
    <input id="{{ $name }}" name="{{ $name }}" type="{{ $type }}"
        {{ $attributes->class([
            'block h-10 w-full rounded-md border bg-white px-3 text-[15px] outline-none transition',
            'placeholder:text-stone-400 focus:border-accent focus:ring-3 focus:ring-accent/15',
            $errors->has($name) ? 'border-red-400' : 'border-stone-300',
        ]) }}>
</div>
