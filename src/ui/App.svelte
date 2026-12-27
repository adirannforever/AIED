<script lang="ts">
    import { EXAMPLES } from '../app/examples.ts';
    import { solveExplore, type ExploreInput, type Outcome } from '../app/explore.ts';
    import { fromQuery, toQuery } from '../app/url.ts';
    import type { MethodId } from '../core/index.ts';
    import Comparison from './Comparison.svelte';
    import Keypad from './Keypad.svelte';
    import Learn from './Learn.svelte';
    import { prefs, savePrefs, t, tm } from './prefs.svelte.ts';
    import Reference from './Reference.svelte';
    import MethodPicker from './MethodPicker.svelte';
    import ProblemField from './ProblemField.svelte';
    import ResultSummary from './ResultSummary.svelte';
    import SolutionPlot from './SolutionPlot.svelte';
    import StepDetail from './StepDetail.svelte';
    import StepTable from './StepTable.svelte';

    const shared = fromQuery(location.search, EXAMPLES[0]!.input, 'rk4');
    const input: ExploreInput = $state({ ...shared.input });
    let method: MethodId = $state(shared.method);
    // What was last solved, to tell when the result no longer matches the form.
    let solved = $state(JSON.stringify(shared.input));
    let outcome: Outcome = $state(solveExplore(shared.input, shared.method));
    let equationInput: HTMLInputElement | undefined = $state();
    let copied = $state('');

    const MODES = ['learn', 'explore', 'reference'] as const;
    type Mode = (typeof MODES)[number];
    const modeFromHash = (): Mode => MODES.find((id) => location.hash === `#${id}`) ?? 'explore';
    let mode: Mode = $state(modeFromHash());

    savePrefs();

    const result = $derived(outcome.ok ? outcome.result : undefined);
    const stale = $derived(JSON.stringify(input) !== solved);
    const errorFor = (field: keyof ExploreInput) =>
        !outcome.ok && outcome.field === field ? tm(outcome.message) : undefined;

    let selected = $state(3);
    // Small screens show one panel at a time and hide the form until asked.
    let view: 'graph' | 'step' | 'table' = $state('graph');
    let editing = $state(false);

    const views = [
        ['graph', 'Gráfica'],
        ['step', 'Paso'],
        ['table', 'Tabla'],
    ] as const;
    const modes = [
        ['learn', 'Aprender'],
        ['explore', 'Explorar'],
        ['reference', 'Referencia'],
    ] as const;

    function solve() {
        solved = JSON.stringify(input);
        outcome = solveExplore(input, method);
        copied = '';
        if (outcome.ok) {
            selected = Math.max(1, Math.min(selected, outcome.result.steps));
            history.replaceState(null, '', `${toQuery(input, method)}${location.hash}`);
        }
    }

    function submit(event: SubmitEvent) {
        event.preventDefault();
        solve();
        if (outcome.ok) editing = false;
    }

    function load(id: string, chosen?: MethodId) {
        const example = EXAMPLES.find((item) => item.id === id);
        if (!example) return;
        Object.assign(input, example.input);
        method = chosen ?? example.method;
        selected = 1;
        solve();
    }

    function tryInExplore(id: string, chosen: MethodId) {
        load(id, chosen);
        editing = false;
        location.hash = 'explore';
        window.scrollTo(0, 0);
    }

    async function share() {
        try {
            await navigator.clipboard.writeText(location.href);
            copied = 'Enlace copiado.';
        } catch {
            copied = 'No se pudo copiar: usa la dirección del navegador.';
        }
    }
</script>

<svelte:window onhashchange={() => (mode = modeFromHash())} />

<header>
    <strong>AIED</strong>
    <nav class="modes" aria-label={t('Secciones')}>
        {#each modes as [id, label] (id)}
            <a href="#{id}" aria-current={mode === id ? 'page' : undefined}>{t(label)}</a>
        {/each}
    </nav>
    <div class="prefs">
        <select aria-label={t('Idioma')} bind:value={prefs.lang} onchange={savePrefs}>
            <option value="es">ES</option>
            <option value="en">EN</option>
        </select>
        <select aria-label={t('Tema')} bind:value={prefs.theme} onchange={savePrefs}>
            <option value="auto">{t('Automático')}</option>
            <option value="light">{t('Claro')}</option>
            <option value="dark">{t('Oscuro')}</option>
        </select>
    </div>
</header>

{#if mode === 'learn'}
    <Learn ontry={tryInExplore} />
{:else if mode === 'reference'}
    <Reference />
{/if}

<div class={['layout', { hidden: mode !== 'explore' }]}>
    <div class="side">
        <div class="summary">
            <span>dy/dt = {input.equation}, y({input.t0}) = {input.y0}, h = {input.h}</span>
            <button type="button" aria-expanded={editing} onclick={() => (editing = !editing)}>
                {editing ? t('Cerrar') : t('Editar')}
            </button>
        </div>
        <form class={{ editing }} onsubmit={submit} novalidate>
            <label class="examples">
                {t('Ejemplos')}
                <select value="" onchange={(event) => { load(event.currentTarget.value); event.currentTarget.value = ''; }}>
                    <option value="" disabled>{t('Elige un ejemplo…')}</option>
                    {#each EXAMPLES as example (example.id)}
                        <option value={example.id}>{t(example.label)}</option>
                    {/each}
                </select>
            </label>
            <ProblemField label={t('Ecuación dy/dt =')} bind:value={input.equation} bind:element={equationInput} error={errorFor('equation')} large />
            <Keypad bind:value={input.equation} input={equationInput} />
            <div class="grid">
                <ProblemField label={t('Inicio t₀')} bind:value={input.t0} error={errorFor('t0')} numeric />
                <ProblemField label={t('Final t')} bind:value={input.tEnd} error={errorFor('tEnd')} numeric />
                <ProblemField label={t('Valor inicial y₀')} bind:value={input.y0} error={errorFor('y0')} numeric />
                <ProblemField label={t('Paso h')} bind:value={input.h} error={errorFor('h')} numeric />
            </div>
            <button type="submit" class="primary">{t('Resolver')}</button>
        </form>
        <!-- Changing the method recomputes at once: it is how methods get compared. -->
        <div class="method"><MethodPicker bind:value={method} onchange={solve} /></div>
        <div class="share">
            <button type="button" onclick={share}>{t('Copiar enlace a este problema')}</button>
            <span role="status">{copied && t(copied)}</span>
        </div>
    </div>

    <main aria-live="polite">
        {#if result}
            {#if stale}
                <p class="notice">{t('Cambiaste los datos. Pulsa Resolver para actualizar el resultado.')}</p>
            {/if}
            {#if result.unreliable}
                <p class="warning" role="alert">⚠ {t('No confíes en este resultado: el error es grande comparado con la solución. Prueba un h más pequeño.')}</p>
            {/if}
            <ResultSummary {result} {stale} />

            {#if result.steps > 0}
                <nav class="views" aria-label={t('Vista')}>
                    {#each views as [id, label] (id)}
                        <button type="button" aria-pressed={view === id} onclick={() => (view = id)}>{t(label)}</button>
                    {/each}
                </nav>

                <div class={['panels', view, { stale }]}>
                    <div class="plot"><SolutionPlot {result} {selected} /></div>
                    <div class="step"><StepDetail {result} {selected} onselect={(i) => (selected = i)} /></div>
                    <div class="table"><StepTable {result} {selected} onselect={(i) => { selected = i; view = 'step'; }} /></div>
                    <div class="compare"><Comparison {result} /></div>
                </div>
            {:else}
                <p class="notice">{t('El inicio y el final coinciden: no hay pasos que mostrar.')}</p>
            {/if}
        {:else if !outcome.ok && !outcome.field}
            <p class="problem" role="alert">{t('No se pudo resolver.')} {tm(outcome.message)}</p>
        {:else}
            <p class="notice">{t('Corrige el dato marcado y pulsa Resolver.')}</p>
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
        border-bottom: 1px solid var(--color-border);
    }

    header strong {
        font-size: var(--font-size-lg);
    }

    .modes {
        display: flex;
        align-self: stretch;
        gap: var(--space-2);
    }

    .modes a {
        display: flex;
        align-items: center;
        padding: 0 var(--space-3);
        border-bottom: 3px solid transparent;
        color: var(--color-text);
        text-decoration: none;
    }

    .modes a[aria-current='page'] {
        border-bottom-color: var(--color-accent);
        font-weight: 700;
    }

    .prefs {
        display: flex;
        gap: var(--space-2);
        margin-left: auto;
    }

    select {
        min-height: 40px;
        padding: 0 var(--space-2);
        border: 1px solid var(--color-border-strong);
        border-radius: var(--radius-base);
        color: var(--color-text);
        background: var(--color-surface);
        font: inherit;
    }

    .examples {
        display: flex;
        flex-direction: column;
        gap: var(--space-1);
        font-size: var(--font-size-sm);
    }

    .share button {
        min-height: 36px;
        padding: 0;
        border: 0;
        color: var(--color-accent);
        background: none;
        font-size: var(--font-size-sm);
        cursor: pointer;
    }

    .share span {
        display: block;
        color: var(--color-text-muted);
        font-size: var(--font-size-sm);
    }

    .warning {
        padding: var(--space-3) var(--space-4);
        border: 2px solid var(--color-warning);
        border-radius: var(--radius-base);
        color: var(--color-warning);
        font-weight: 600;
    }

    .layout.hidden {
        display: none;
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
    .views {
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
        color: var(--color-on-accent);
        background: var(--color-accent);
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
            flex-wrap: wrap;
            gap: 0 var(--space-3);
            padding: var(--space-2) var(--space-4) 0;
        }

        .modes {
            order: 3;
            width: 100%;
            min-height: 44px;
        }

        .modes a {
            flex: 1;
            justify-content: center;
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
            color: var(--color-accent);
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

        .views {
            display: flex;
            margin-top: var(--space-3);
            border-bottom: 1px solid var(--color-border);
        }

        .views button {
            flex: 1;
            min-height: 44px;
            border: 0;
            border-bottom: 3px solid transparent;
            background: none;
            font-weight: 600;
        }

        .views button[aria-pressed='true'] {
            border-bottom-color: var(--color-accent);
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
