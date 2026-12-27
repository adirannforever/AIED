<script lang="ts">
    import { solveExplore, type ExploreInput, type Outcome } from '../app/explore.ts';
    import type { MethodId } from '../core/index.ts';
    import Comparison from './Comparison.svelte';
    import MethodPicker from './MethodPicker.svelte';
    import ProblemField from './ProblemField.svelte';
    import ResultSummary from './ResultSummary.svelte';
    import SolutionPlot from './SolutionPlot.svelte';
    import StepDetail from './StepDetail.svelte';
    import StepTable from './StepTable.svelte';

    const input: ExploreInput = $state({ equation: 't + y', t0: '0', y0: '1', tEnd: '1', h: '0.2' });
    let method: MethodId = $state('rk4');
    // What was last solved, to tell when the result no longer matches the form.
    let solved = $state(JSON.stringify(input));
    let outcome: Outcome = $state(solveExplore(input, 'rk4'));

    const result = $derived(outcome.ok ? outcome.result : undefined);
    const stale = $derived(JSON.stringify(input) !== solved);
    const errorFor = (field: keyof ExploreInput) =>
        !outcome.ok && outcome.field === field ? outcome.message : undefined;

    let selected = $state(3);
    // Small screens show one panel at a time and hide the form until asked.
    let view: 'graph' | 'step' | 'table' = $state('graph');
    let editing = $state(false);

    const views = [
        ['graph', 'Gráfica'],
        ['step', 'Paso'],
        ['table', 'Tabla'],
    ] as const;

    function solve() {
        solved = JSON.stringify(input);
        outcome = solveExplore(input, method);
        if (outcome.ok) selected = Math.max(1, Math.min(selected, outcome.result.steps));
    }

    function submit(event: SubmitEvent) {
        event.preventDefault();
        solve();
        if (outcome.ok) editing = false;
    }
</script>

<header>
    <strong>AIED</strong>
    <span>Explorar</span>
    <a href="./index.html">Versión anterior</a>
</header>

<div class="layout">
    <div class="side">
        <div class="summary">
            <span>dy/dt = {input.equation}, y({input.t0}) = {input.y0}, h = {input.h}</span>
            <button type="button" aria-expanded={editing} onclick={() => (editing = !editing)}>
                {editing ? 'Cerrar' : 'Editar'}
            </button>
        </div>
        <form class={{ editing }} onsubmit={submit} novalidate>
            <ProblemField label="Ecuación dy/dt =" bind:value={input.equation} error={errorFor('equation')} large />
            <div class="grid">
                <ProblemField label="Inicio t₀" bind:value={input.t0} error={errorFor('t0')} numeric />
                <ProblemField label="Final t" bind:value={input.tEnd} error={errorFor('tEnd')} numeric />
                <ProblemField label="Valor inicial y₀" bind:value={input.y0} error={errorFor('y0')} numeric />
                <ProblemField label="Paso h" bind:value={input.h} error={errorFor('h')} numeric />
            </div>
            <button type="submit" class="primary">Resolver</button>
        </form>
        <!-- Changing the method recomputes at once: it is how methods get compared. -->
        <div class="method"><MethodPicker bind:value={method} onchange={solve} /></div>
    </div>

    <main aria-live="polite">
        {#if result}
            {#if stale}
                <p class="notice">Cambiaste los datos. Pulsa Resolver para actualizar el resultado.</p>
            {/if}
            <ResultSummary {result} {stale} />

            {#if result.steps > 0}
                <nav aria-label="Vista">
                    {#each views as [id, label] (id)}
                        <button type="button" aria-pressed={view === id} onclick={() => (view = id)}>{label}</button>
                    {/each}
                </nav>

                <div class={['panels', view, { stale }]}>
                    <div class="plot"><SolutionPlot {result} {selected} /></div>
                    <div class="step"><StepDetail {result} {selected} onselect={(i) => (selected = i)} /></div>
                    <div class="table"><StepTable {result} {selected} onselect={(i) => { selected = i; view = 'step'; }} /></div>
                    <div class="compare"><Comparison {result} /></div>
                </div>
            {:else}
                <p class="notice">El inicio y el final coinciden: no hay pasos que mostrar.</p>
            {/if}
        {:else if !outcome.ok && !outcome.field}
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

    .side {
        display: flex;
        flex-direction: column;
        gap: var(--space-5);
        padding: var(--space-5);
        border-right: 1px solid var(--color-border);
        background: var(--color-surface-muted);
    }

    form {
        display: flex;
        flex-direction: column;
        gap: var(--space-4);
    }

    .summary,
    nav {
        display: none;
    }

    .panels {
        display: grid;
        grid-template-columns: minmax(0, 1fr) 360px;
        grid-template-areas:
            'plot step'
            'compare step'
            'table step';
        grid-template-rows: auto auto 1fr;
        align-items: start;
        gap: var(--space-6);
        margin-top: var(--space-5);
    }

    .plot { grid-area: plot; }
    .step { grid-area: step; position: sticky; top: var(--space-4); }
    .table { grid-area: table; }
    .compare { grid-area: compare; }

    .panels.stale {
        opacity: 0.55;
    }

    .grid {
        display: grid;
        grid-template-columns: repeat(2, minmax(0, 1fr));
        gap: var(--space-3);
        align-items: start;
    }

    .primary {
        min-height: 56px;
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

    @media (max-width: 1150px) {
        .panels {
            grid-template-columns: minmax(0, 1fr);
            grid-template-areas: 'plot' 'step' 'compare' 'table';
        }

        .step {
            position: static;
        }
    }

    @media (max-width: 720px) {
        header {
            padding: 0 var(--space-4);
        }

        .layout {
            display: block;
        }

        .side {
            gap: var(--space-3);
            border-right: 0;
            border-bottom: 1px solid var(--color-border);
            padding: var(--space-3) var(--space-4);
        }

        .summary {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: var(--space-3);
            font-family: 'Cambria Math', Cambria, serif;
        }

        .summary span {
            min-width: 0;
            overflow-wrap: anywhere;
        }

        .summary button {
            min-height: 44px;
            padding: 0;
            border: 0;
            color: var(--color-brand-accessible);
            background: none;
            font-family: var(--font-family-ui);
            font-weight: 700;
        }

        form:not(.editing) {
            display: none;
        }

        main {
            padding: var(--space-4);
        }

        nav {
            display: flex;
            margin-top: var(--space-3);
            border-bottom: 1px solid var(--color-border);
        }

        nav button {
            flex: 1;
            min-height: 44px;
            border: 0;
            border-bottom: 3px solid transparent;
            background: none;
            font-weight: 600;
        }

        nav button[aria-pressed='true'] {
            border-bottom-color: var(--color-brand-accessible);
        }

        .panels {
            display: block;
            margin-top: var(--space-3);
        }

        .panels > div {
            display: none;
        }

        .panels.graph > .plot,
        .panels.graph > .compare,
        .panels.step > .step,
        .panels.table > .table {
            display: block;
        }

        .compare {
            margin-top: var(--space-5);
            overflow-x: auto;
        }
    }
</style>
