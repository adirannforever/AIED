<script lang="ts">
    import { scaleLinear } from 'd3-scale';
    import type { ExploreResult } from '../app/explore.ts';

    import { t } from './prefs.svelte.ts';

    let { result, selected }: { result: ExploreResult; selected: number } = $props();

    let width = $state(600);
    const height = $derived(width < 500 ? 260 : 340);
    const margin = { left: 52, right: 16, top: 12, bottom: 28 };

    /** Long runs are thinned out: more points than pixels add nothing. */
    function thin<T>(points: T[]): T[] {
        const every = Math.ceil(points.length / 800);
        return points.filter((_, i) => i % every === 0 || i === points.length - 1);
    }

    const numeric = $derived(thin(result.rows));
    const curve = $derived(thin(result.curve.points).filter((p) => Number.isFinite(p.y)));

    function extent(values: number[]): [number, number] {
        let low = Infinity;
        let high = -Infinity;
        for (const value of values) {
            low = Math.min(low, value);
            high = Math.max(high, value);
        }
        return low === high ? [low - 1, high + 1] : [low, high];
    }

    const x = $derived(
        scaleLinear(extent(numeric.map((p) => p.t)), [margin.left, width - margin.right]),
    );
    const y = $derived(
        scaleLinear(extent([...numeric, ...curve].map((p) => p.y)), [height - margin.bottom, margin.top]).nice(),
    );
    const line = (points: { t: number; y: number }[]) => points.map((p) => `${x(p.t)},${y(p.y)}`).join(' ');
    const tick = (value: number) => Number(value.toPrecision(6)).toString();

    const from = $derived(result.rows[selected - 1]);
    const to = $derived(result.rows[selected]);
    const curveName = $derived(result.curve.kind === 'exact' ? t('solución exacta') : t('{method} con h/2', { method: result.method }));
</script>

<figure bind:clientWidth={width}>
    <svg {width} {height} role="img" aria-label={t('Solución numérica de y respecto de t')}>
        {#if from && to}
            <rect class="band" x={Math.min(x(from.t), x(to.t))} y={margin.top} width={Math.abs(x(to.t) - x(from.t))} height={height - margin.top - margin.bottom} />
        {/if}
        {#each y.ticks(5) as value (value)}
            <line class="grid" x1={margin.left} x2={width - margin.right} y1={y(value)} y2={y(value)} />
            <text x={margin.left - 8} y={y(value) + 4} text-anchor="end">{tick(value)}</text>
        {/each}
        {#each x.ticks(width < 500 ? 4 : 8) as value (value)}
            <line class="grid" x1={x(value)} x2={x(value)} y1={margin.top} y2={height - margin.bottom} />
            <text x={x(value)} y={height - 8} text-anchor="middle">{tick(value)}</text>
        {/each}
        <polyline class="numeric" points={line(numeric)} />
        {#if curve.length}
            <polyline class="reference" points={line(curve)} />
        {/if}
        {#if result.rows.length <= 60}
            {#each result.rows as point (point.index)}
                <circle class="dot" cx={x(point.t)} cy={y(point.y)} r="3.5" />
            {/each}
        {/if}
        {#if from && to}
            <line class="selected" x1={x(from.t)} y1={y(from.y)} x2={x(to.t)} y2={y(to.y)} />
            <circle class="end" cx={x(to.t)} cy={y(to.y)} r="6" />
        {/if}
    </svg>
    <figcaption>
        <span><i class="solid"></i>{result.method}</span>
        {#if curve.length}<span><i class="dashed"></i>{curveName}</span>{/if}
    </figcaption>
</figure>

<style>
    figure {
        min-width: 0;
        margin: 0;
    }

    svg {
        display: block;
    }

    text {
        fill: var(--color-text-muted);
        font-size: 12px;
    }

    polyline {
        fill: none;
    }

    .grid {
        stroke: var(--color-grid);
    }

    .band {
        fill: var(--color-accent-soft);
    }

    .numeric {
        stroke: var(--color-accent);
        stroke-width: 2.5;
    }

    .reference {
        stroke: var(--color-text);
        stroke-width: 1.5;
        stroke-dasharray: 5 4;
    }

    .dot {
        fill: var(--color-accent);
    }

    .selected {
        stroke: var(--color-accent);
        stroke-width: 6;
        stroke-linecap: round;
    }

    .end {
        fill: var(--color-surface);
        stroke: var(--color-accent);
        stroke-width: 3;
    }

    figcaption {
        display: flex;
        flex-wrap: wrap;
        gap: var(--space-4);
        color: var(--color-text-muted);
        font-size: var(--font-size-sm);
    }

    i {
        display: inline-block;
        width: 24px;
        margin-right: var(--space-2);
        vertical-align: middle;
        border-top: 3px solid var(--color-accent);
    }

    i.dashed {
        border-top: 2px dashed var(--color-text);
    }
</style>
