<script lang="ts">
    import { convergence, LESSONS } from '../app/lessons.ts';
    import { formatError } from '../app/format.ts';
    import type { MethodId } from '../core/index.ts';
    import { t } from './prefs.svelte.ts';

    let { ontry }: { ontry: (example: string, method: MethodId) => void } = $props();
    const table = convergence();
</script>

<main>
    <h1>{t('Aprender')}</h1>
    <p>{t('Siete ideas en orden. Cada una termina en un problema que puedes abrir y mirar paso a paso.')}</p>
    <ol>
        {#each LESSONS as lesson (lesson.title)}
            <li>
                <h2>{t(lesson.title)}</h2>
                {#each lesson.body as paragraph (paragraph)}
                    <p>{t(paragraph)}</p>
                {/each}
                {#if lesson.formula}<p class="formula">{lesson.formula}</p>{/if}
                {#if lesson.showConvergence}
                    <table>
                        <caption>{t('Error en y(1) para y′ = y, y(0) = 1. Calculado ahora en tu navegador.')}</caption>
                        <thead>
                            <tr><th scope="col">h</th><th scope="col">Euler</th><th scope="col">Heun</th><th scope="col">RK4</th></tr>
                        </thead>
                        <tbody>
                            {#each table as row (row.h)}
                                <tr><th scope="row">{row.h}</th><td>{formatError(row.euler)}</td><td>{formatError(row.heun)}</td><td>{formatError(row.rk4)}</td></tr>
                            {/each}
                        </tbody>
                    </table>
                {/if}
                <button type="button" onclick={() => ontry(lesson.example, lesson.method)}>{t('Probarlo en Explorar')}</button>
            </li>
        {/each}
    </ol>
</main>

<style>
    main {
        max-width: 72ch;
        margin: 0 auto;
        padding: var(--space-5) var(--space-4) var(--space-7);
        line-height: 1.6;
    }

    li {
        margin-bottom: var(--space-6);
        padding-left: var(--space-2);
    }

    h2 {
        margin: 0;
        font-size: var(--font-size-lg);
    }

    .formula {
        font: 19px/1.7 'Cambria Math', Cambria, serif;
        overflow-wrap: anywhere;
    }

    table {
        width: 100%;
        margin-bottom: var(--space-4);
        border-collapse: collapse;
        font-size: var(--font-size-sm);
        font-variant-numeric: tabular-nums;
    }

    caption {
        color: var(--color-text-muted);
        text-align: left;
    }

    th,
    td {
        padding: var(--space-2);
        border-bottom: 1px solid var(--color-grid);
        text-align: right;
        white-space: nowrap;
    }

    button {
        min-height: 44px;
        padding: 0 var(--space-4);
        border: 1px solid var(--color-accent);
        border-radius: var(--radius-base);
        color: var(--color-accent);
        background: var(--color-surface);
        font-weight: 600;
        cursor: pointer;
    }
</style>
