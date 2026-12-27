import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

// Relative asset paths so the build also works under a GitHub Pages subpath.
export default defineConfig({
    base: './',
    plugins: [svelte()],
});
