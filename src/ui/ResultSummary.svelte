<script lang="ts">
    import type { ExploreResult } from '../app/explore.ts';
    import { formatError, formatEstimate, formatValue } from '../app/format.ts';

    let { result, stale }: { result: ExploreResult; stale: boolean } = $props();
</script>

<section class={{ stale }} aria-label="Resultado">
    <div>
        <p class="label">y({result.tEnd}) con {result.method}</p>
        <p class="value">{formatValue(result.yEnd)}</p>
    </div>

    <div>

    {#if result.error.kind === 'exact'}
        <p class="error">error {formatError(result.error.value)}</p>
        <p class="label">frente a la solución exacta, que vale {formatValue(result.error.reference)}</p>
    {:else if result.error.kind === 'estimate'}
        <p class="error">error estimado {formatEstimate(result.error.value, result.yEnd)}</p>
        <p class="label">calculado repitiendo con la mitad del paso; no conocemos la solución exacta</p>
    {:else}
        <p class="label">No fue posible estimar el error de este problema.</p>
    {/if}
    </div>

    <p class="label cost">{result.steps} pasos, {result.evaluations} evaluaciones de f</p>
</section>

<style>
    p {
        margin: 0;
    }

    section {
        display: flex;
        flex-wrap: wrap;
        align-items: flex-end;
        gap: var(--space-3) var(--space-6);
    }

    .cost {
        margin-left: auto;
    }

    .stale {
        opacity: 0.55;
    }

    .label {
        color: var(--color-text-muted);
        font-size: var(--font-size-sm);
    }

    .value {
        font-size: clamp(34px, 9vw, 48px);
        font-weight: 700;
        line-height: 1.15;
        font-variant-numeric: tabular-nums;
        overflow-wrap: anywhere;
    }

    .error {
        font-size: var(--font-size-lg);
        font-weight: 600;
    }
</style>
