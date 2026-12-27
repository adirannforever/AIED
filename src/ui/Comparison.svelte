<script lang="ts">
    import type { ExploreResult } from '../app/explore.ts';
    import { formatError, formatEstimate, formatValue } from '../app/format.ts';

    import { t, tm } from './prefs.svelte.ts';

    let { result }: { result: ExploreResult } = $props();
    const known = $derived(result.error.kind === 'exact');
</script>

<section aria-label={t('Comparación de métodos')}>
    <h2>{t('Los tres métodos en t = {t}, con el mismo h', { t: result.tEnd })}</h2>
    <table>
        <thead>
            <tr>
                <th scope="col">{t('Método')}</th>
                <th scope="col">y</th>
                <th scope="col">{known ? t('Error') : t('Error estimado')}</th>
                <th scope="col" class="wide">{t('Orden')}</th>
                <th scope="col">{t('Veces que evalúa f')}</th>
            </tr>
        </thead>
        <tbody>
            {#each result.comparison as row (row.id)}
                <tr class={{ on: row.id === result.methodId }}>
                    <th scope="row">{row.name}</th>
                    <td>{formatValue(row.yEnd)}</td>
                    <td>
                        {#if row.error.kind === 'unknown'}
                            —
                        {:else if row.error.kind === 'estimate'}
                            {formatEstimate(row.error.value, row.yEnd, tm('menor que'))}
                        {:else}
                            {formatError(row.error.value)}
                        {/if}
                    </td>
                    <td class="wide">{row.order}</td>
                    <td>{row.evaluations}</td>
                </tr>
            {/each}
        </tbody>
    </table>
</section>

<style>
    h2 {
        margin: 0 0 var(--space-2);
        font-size: var(--font-size-md);
    }

    table {
        width: 100%;
        border-collapse: collapse;
        font-size: var(--font-size-sm);
        font-variant-numeric: tabular-nums;
    }

    th,
    td {
        padding: var(--space-2);
        border-bottom: 1px solid var(--color-grid);
        text-align: right;
    }

    thead th {
        color: var(--color-text-muted);
    }

    th:first-child {
        text-align: left;
    }

    .on {
        background: var(--color-accent-soft);
    }

    td {
        white-space: nowrap;
    }

    @media (max-width: 500px) {
        .wide {
            display: none;
        }
    }
</style>
