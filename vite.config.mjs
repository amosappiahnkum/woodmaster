import { defineConfig } from 'vite'
import laravel from 'laravel-vite-plugin'
import react from '@vitejs/plugin-react'

export default defineConfig({
    plugins: [
        laravel({
            // Order matters: the Sass bundle (antd reset + Bootstrap 4) must load
            // before the Tailwind bundle, as it did with Laravel Mix.
            input: [
                'resources/sass/app.scss',
                'resources/css/app.css',
                'resources/js/app.jsx',
            ],
            refresh: true,
        }),
        react(),
    ],
    css: {
        preprocessorOptions: {
            scss: {
                // Bootstrap 4's Sass uses syntax that modern Dart Sass warns about.
                quietDeps: true,
                silenceDeprecations: ['import', 'global-builtin', 'color-functions', 'if-function'],
            },
        },
    },
})
