<script lang="ts">
    import { scaleLinear } from 'd3-scale';
    import type { ExploreResult } from '../app/explore.ts';
    import { formatTime, formatValue } from '../app/format.ts';
    import { explainStep, short } from '../app/step.ts';

    import { t } from './prefs.svelte.ts';

    interface Props {
        result: ExploreResult;
        selected: number;
        onselect: (index: number) => void;
    }

    let { result, selected, onselect }: Props = $props();

    let width = $state(360);
    const height = 220;
    let picked: number | undefined = $state();

    const step = $derived(result.stepData[selected - 1]!);
    const info = $derived(explainStep(result.methodId, step));

    // A highlighted slope belongs to one step of one method.
    $effect(() => {
        void step;
        picked = undefined;
    });

    const x = $derived(
        scaleLinear([Math.min(step.t, step.tNext) - Math.abs(step.h) * 0.2, Math.max(step.t, step.tNext) + Math.abs(step.h) * 0.2], [12, width - 12]),
    );
    const y = $derived.by(() => {
        const values = [step.y[0]!, step.yNext[0]!, ...info.slopes.map((s) => s.y)];
        const low = Math.min(...values);
        const high = Math.max(...values);
        const pad = (high - low) * 0.15 || 1;
        return scaleLinear([low - pad, high + pad], [height - 8, 8]);
    });

    const marks = $derived(
        info.slopes.map((slope, i) => {
            const half = Math.abs(step.h) * 0.14;
            const cx = x(slope.t);
            const cy = y(slope.y);
            // Two slopes share the middle of an RK4 step: the higher one is labelled above.
            const twin = info.slopes.find((other, j) => j !== i && other.t === slope.t);
            const below = twin !== undefined && (slope.y < twin.y || (slope.y === twin.y && i === 1));
            const last = !twin && i === info.slopes.length - 1 && i > 0;
            return {
                ...slope,
                i,
                cx,
                cy,
                x1: x(slope.t - half),
                y1: y(slope.y - slope.k * half),
                x2: x(slope.t + half),
                y2: y(slope.y + slope.k * half),
                // Labels go on the side of the point the line does not cross.
                lx: cx + (below === slope.k >= 0 ? 6 : last && slope.k >= 0 ? -24 : -18),
                ly: cy + (below ? 20 : -10),
            };
        }),
    );
    const detail = $derived(picked === undefined ? undefined : info.slopes[picked]);
    const total = $derived(result.stepData.length);
</script>

<section aria-label={t('Paso ampliado')}>
    <header>
        <h2>{t('Paso {n} de {total}', { n: selected, total })}</h2>
        <span>{t('t de {from} a {to}', { from: formatTime(step.t), to: formatTime(step.tNext) })}</span>
    </header>

    <div bind:clientWidth={width}>
        <svg {width} {height} role="img" aria-label={t('Pendientes que usa el método dentro del paso')}>
            <line class="chord" x1={x(step.t)} y1={y(step.y[0]!)} x2={x(step.tNext)} y2={y(step.yNext[0]!)} />
            <circle class="end" cx={x(step.tNext)} cy={y(step.yNext[0]!)} r="6" />
            {#each marks as mark (mark.i)}
                <g class={{ faded: picked !== undefined && picked !== mark.i, on: picked === mark.i }}>
                    <line class="slope" x1={mark.x1} y1={mark.y1} x2={mark.x2} y2={mark.y2} />
                    <circle class="point" cx={mark.cx} cy={mark.cy} r="3.5" />
                    <text x={mark.lx} y={mark.ly}>{mark.name}</text>
                </g>
            {/each}
        </svg>
    </div>

    <div class="slopes">
        {#each info.slopes as slope, i (slope.name)}
            <button type="button" aria-pressed={picked === i} onclick={() => (picked = picked === i ? undefined : i)}>
                <b>{slope.name}</b><small>{t(slope.where)}</small><span>{formatValue(slope.k)}</span>
            </button>
        {/each}
    </div>
    <p class="hint">
        {#if detail}
            {detail.name} = f({short(detail.t)}, {short(detail.y)}) = {short(detail.k)}
        {:else}
            {t('Toca una k para verla sola.')}
        {/if}
    </p>

    <div class="formula">
        <div><i>{info.general}</i></div>
        <div>{info.numbers}</div>
        <div><strong>{info.result}</strong></div>
    </div>

    <div class="pager">
        <button type="button" disabled={selected <= 1} onclick={() => onselect(selected - 1)}>◀ {t('Anterior')}</button>
        <button type="button" disabled={selected >= total} onclick={() => onselect(selected + 1)}>{t('Siguiente')} ▶</button>
    </div>
</section>

<style>
    section {
        min-width: 0;
    }

    header {
        display: flex;
        justify-content: space-between;
        align-items: baseline;
        gap: var(--space-2);
    }

    h2 {
        margin: 0;
        font-size: var(--font-size-md);
    }

    header span,
    .hint {
        color: var(--color-text-muted);
        font-size: var(--font-size-sm);
    }

    svg {
        display: block;
    }

    .chord {
        stroke: var(--color-accent);
        stroke-width: 2.5;
    }

    .end {
        fill: var(--color-accent);
    }

    .slope {
        stroke: var(--color-text);
        stroke-width: 3;
        stroke-linecap: round;
    }

    .point {
        fill: var(--color-surface);
        stroke: var(--color-text);
        stroke-width: 2;
    }

    text {
        fill: var(--color-text);
        font: italic 15px 'Cambria Math', Cambria, serif;
    }

    .faded {
        opacity: 0.18;
    }

    .on .slope {
        stroke: var(--color-accent);
        stroke-width: 5;
    }

    button {
        border: 1px solid var(--color-border);
        border-radius: var(--radius-base);
        background: var(--color-surface);
        cursor: pointer;
    }

    button:disabled {
        opacity: 0.4;
        cursor: default;
    }

    .slopes {
        display: flex;
        flex-direction: column;
        gap: var(--space-1);
    }

    .slopes button {
        display: flex;
        align-items: baseline;
        gap: var(--space-3);
        min-height: 44px;
        padding: var(--space-2) var(--space-3);
        text-align: left;
    }

    .slopes button[aria-pressed='true'] {
        border-color: var(--color-accent);
        background: var(--color-accent-soft);
    }

    b {
        width: 24px;
        font: italic 18px 'Cambria Math', Cambria, serif;
    }

    small {
        flex: 1;
        color: var(--color-text-muted);
    }

    .slopes span {
        font-variant-numeric: tabular-nums;
    }

    .hint {
        min-height: 20px;
        margin: var(--space-2) 0;
    }

    .formula {
        font: 17px/1.7 'Cambria Math', Cambria, serif;
        overflow-wrap: anywhere;
    }

    .pager {
        display: flex;
        gap: var(--space-2);
        margin-top: var(--space-3);
    }

    .pager button {
        flex: 1;
        min-height: 44px;
    }
</style>
