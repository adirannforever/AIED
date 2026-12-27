<script lang="ts">
    import type { ExploreResult } from '../app/explore.ts';
    import { formatError, formatEstimate, formatValue } from '../app/format.ts';

    import { t, tm } from './prefs.svelte.ts';

    let { result, stale }: { result: ExploreResult; stale: boolean } = $props();
</script>

<section class={{ stale }} aria-label={t('Resultado')}>
    <div>
        <p class="label">{t('y({t}) con {method}', { t: result.tEnd, method: result.method })}</p>
        <p class="value">{formatValue(result.yEnd)}</p>
    </div>

    <div>

    {#if result.error.kind === 'exact'}
        <p class="error">{t('error {value}', { value: formatError(result.error.value) })}</p>
        <p class="label">{t('frente a la solución exacta, que vale {value}', { value: formatValue(result.error.reference) })}</p>
    {:else if result.error.kind === 'estimate'}
        <p class="error">{t('error estimado {value}', { value: formatEstimate(result.error.value, result.yEnd, tm('menor que')) })}</p>
        <p class="label">{t('calculado repitiendo con la mitad del paso; no conocemos la solución exacta')}</p>
    {:else}
        <p class="label">{t('No fue posible estimar el error de este problema.')}</p>
    {/if}
    </div>

    <p class="label cost">{t('{steps} pasos, {count} evaluaciones de f', { steps: result.steps, count: result.evaluations })}</p>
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
