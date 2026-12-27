import { svelte } from '@sveltejs/vite-plugin-svelte';
import { defineConfig } from 'vite';

// Relative asset paths so the build also works under a GitHub Pages subpath.
// index.html is the current UI; app.html is the Svelte one until it reaches parity.
export default defineConfig({
    base: './',
    plugins: [svelte()],
    build: { rolldownOptions: { input: { main: 'index.html', app: 'app.html' } } },
});
