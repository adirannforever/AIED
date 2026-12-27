<script lang="ts">
    import { solveExplore, type ExploreInput, type Outcome } from '../app/explore.ts';
    import type { MethodId } from '../core/index.ts';
    import MethodPicker from './MethodPicker.svelte';
    import ProblemField from './ProblemField.svelte';
    import ResultSummary from './ResultSummary.svelte';

    const input: ExploreInput = $state({ equation: 't + y', t0: '0', y0: '1', tEnd: '1', h: '0.2' });
    let method: MethodId = $state('rk4');
    // What was last solved, to tell when the result no longer matches the form.
    let solved = $state(JSON.stringify(input));
    let outcome: Outcome = $state(solveExplore(input, 'rk4'));

    const stale = $derived(JSON.stringify(input) !== solved);
    const errorFor = (field: keyof ExploreInput) =>
        !outcome.ok && outcome.field === field ? outcome.message : undefined;

    function solve() {
        solved = JSON.stringify(input);
        outcome = solveExplore(input, method);
    }

    function submit(event: SubmitEvent) {
        event.preventDefault();
        solve();
    }
</script>

<header>
    <strong>AIED</strong>
    <span>Explorar</span>
    <a href="./index.html">Versión anterior</a>
</header>

<div class="layout">
    <form onsubmit={submit} novalidate>
        <ProblemField label="Ecuación dy/dt =" bind:value={input.equation} error={errorFor('equation')} large />
        <div class="grid">
            <ProblemField label="Inicio t₀" bind:value={input.t0} error={errorFor('t0')} numeric />
            <ProblemField label="Final t" bind:value={input.tEnd} error={errorFor('tEnd')} numeric />
            <ProblemField label="Valor inicial y₀" bind:value={input.y0} error={errorFor('y0')} numeric />
            <ProblemField label="Paso h" bind:value={input.h} error={errorFor('h')} numeric />
        </div>
        <!-- Changing the method recomputes at once: it is how methods get compared. -->
        <MethodPicker bind:value={method} onchange={solve} />
        <button type="submit" class="primary">Resolver</button>
    </form>

    <main aria-live="polite">
        {#if outcome.ok}
            {#if stale}
                <p class="notice">Cambiaste los datos. Pulsa Resolver para actualizar el resultado.</p>
            {/if}
            <ResultSummary result={outcome.result} {stale} />
        {:else if !outcome.field}
            <p class="problem" role="alert">No se pudo resolver. {outcome.message}</p>
        {:else}
            <p class="notice">Corrige el dato marcado y pulsa Resolver.</p>
        {/if}
    </main>
</div>

<style>
    header {
        display: flex;
        align-items: center;
        gap: var(--space-4);
        min-height: 56px;
        padding: 0 var(--space-5);
        color: #fff;
        background: var(--color-brand-accessible);
    }

    header strong {
        font-size: var(--font-size-lg);
    }

    header a {
        margin-left: auto;
        padding: var(--space-3) 0;
        color: #fff;
    }

    .layout {
        display: grid;
        grid-template-columns: 320px minmax(0, 1fr);
        min-height: calc(100vh - 56px);
    }

    form {
        display: flex;
        flex-direction: column;
        gap: var(--space-5);
        padding: var(--space-5);
        border-right: 1px solid var(--color-border);
        background: var(--color-surface-muted);
    }

    .grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--space-3);
        align-items: start;
    }

    .primary {
        position: sticky;
        bottom: var(--space-3);
        min-height: 56px;
        margin-top: auto;
        border: 0;
        border-radius: var(--radius-large);
        color: #fff;
        background: var(--color-brand-accessible);
        font-size: var(--font-size-lg);
        font-weight: 700;
        cursor: pointer;
    }

    .primary:hover {
        filter: brightness(0.92);
    }

    main {
        padding: var(--space-5) var(--space-6);
    }

    .notice {
        color: var(--color-text-muted);
    }

    .problem {
        color: var(--color-error);
        font-weight: 600;
    }

    @media (max-width: 720px) {
        header {
            gap: var(--space-3);
            padding: 0 var(--space-4);
        }

        .layout {
            display: block;
        }

        form {
            border-right: 0;
            border-bottom: 1px solid var(--color-border);
            padding: var(--space-4);
        }

        main {
            padding: var(--space-4);
        }
    }
</style>
