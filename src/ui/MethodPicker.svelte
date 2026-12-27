<script lang="ts">
    import { METHODS, type MethodId } from '../core/index.ts';

    import { t } from './prefs.svelte.ts';

    interface Props {
        value: MethodId;
        onchange: () => void;
    }

    let { value = $bindable(), onchange }: Props = $props();
</script>

<fieldset>
    <legend>{t('Método')}</legend>
    <div>
        {#each Object.values(METHODS) as method (method.id)}
            <label class={{ selected: value === method.id }}>
                <input type="radio" name="method" value={method.id} bind:group={value} {onchange} />
                <span>{value === method.id ? '✓ ' : ''}{method.name}</span>
            </label>
        {/each}
    </div>
</fieldset>

<style>
    fieldset {
        margin: 0;
        padding: 0;
        border: 0;
    }

    legend {
        margin-bottom: var(--space-2);
        padding: 0;
        font-size: var(--font-size-sm);
    }

    div {
        display: flex;
        gap: var(--space-1);
        padding: var(--space-1);
        border-radius: var(--radius-large);
        background: var(--color-border);
    }

    label {
        display: grid;
        flex: 1;
        place-items: center;
        min-height: 44px;
        border: 1px solid transparent;
        border-radius: var(--radius-base);
        cursor: pointer;
    }

    label.selected {
        border-color: var(--color-accent);
        color: var(--color-accent);
        background: var(--color-surface);
        font-weight: 700;
    }

    /* Visually hidden but still focusable with the keyboard. */
    input {
        position: absolute;
        opacity: 0;
        pointer-events: none;
    }

    label:has(input:focus-visible) {
        outline: 3px solid var(--color-focus);
        outline-offset: 2px;
    }
</style>
