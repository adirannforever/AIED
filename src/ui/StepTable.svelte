<script lang="ts">
    import type { ExploreResult } from '../app/explore.ts';
    import { formatError, formatEstimate, formatTime, formatValue } from '../app/format.ts';

    interface Props {
        result: ExploreResult;
        selected: number;
        onselect: (index: number) => void;
    }

    let { result, selected, onselect }: Props = $props();

    const SIZE = 50;
    // Follows the selected step, and can still be paged by hand.
    let page = $derived(Math.floor(selected / SIZE));
    const pages = $derived(Math.ceil(result.rows.length / SIZE));

    const rows = $derived(result.rows.slice(page * SIZE, (page + 1) * SIZE));
    const known = $derived(result.error.kind === 'exact');
</script>

<section aria-label="Tabla de pasos">
    <h2>Tabla de pasos</h2>
    <table>
        <thead>
            <tr>
                <th scope="col">Paso</th>
                <th scope="col">t</th>
                <th scope="col">y con {result.method}</th>
                {#if known}<th scope="col" class="wide">y exacta</th>{/if}
                <th scope="col">{known ? 'Error' : 'Error estimado'}</th>
            </tr>
        </thead>
        <tbody>
            {#each rows as row (row.index)}
                <tr class={{ on: row.index === selected }}>
                    <td>
                        {#if row.index === 0}
                            Inicio
                        {:else}
                            <button type="button" aria-pressed={row.index === selected} onclick={() => onselect(row.index)}>
                                Paso {row.index}
                            </button>
                        {/if}
                    </td>
                    <td>{formatTime(row.t)}</td>
                    <td>{formatValue(row.y)}</td>
                    {#if known}<td class="wide">{formatValue(row.exact!)}</td>{/if}
                    <td>{row.error === undefined ? '—' : known || row.index === 0 ? formatError(row.error) : formatEstimate(row.error, row.y)}</td>
                </tr>
            {/each}
        </tbody>
    </table>
    {#if pages > 1}
        <div class="pager">
            <button type="button" disabled={page === 0} onclick={() => (page -= 1)}>◀</button>
            <span>Filas {page * SIZE} a {page * SIZE + rows.length - 1} de {result.rows.length - 1}</span>
            <button type="button" disabled={page >= pages - 1} onclick={() => (page += 1)}>▶</button>
        </div>
    {/if}
</section>

<style>
    section {
        min-width: 0;
    }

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
        height: 40px;
        padding: 0 var(--space-2);
        border-bottom: 1px solid var(--color-grid);
        text-align: right;
    }

    th {
        color: var(--color-text-muted);
    }

    th:first-child,
    td:first-child {
        text-align: left;
    }

    .on {
        background: var(--color-accent-soft);
        font-weight: 700;
    }

    td button {
        min-height: 36px;
        padding: 0;
        border: 0;
        color: var(--color-accent);
        background: none;
        font-weight: inherit;
        text-decoration: underline;
        cursor: pointer;
    }

    .pager {
        display: flex;
        align-items: center;
        justify-content: space-between;
        margin-top: var(--space-2);
        font-size: var(--font-size-sm);
    }

    .pager button {
        min-width: 44px;
        min-height: 44px;
        border: 1px solid var(--color-border);
        border-radius: var(--radius-base);
        background: var(--color-surface);
    }

    @media (max-width: 500px) {
        .wide {
            display: none;
        }
    }
</style>
