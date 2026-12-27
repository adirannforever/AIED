<script lang="ts">
    import { tick } from 'svelte';
    import { t } from './prefs.svelte.ts';

    interface Props {
        value: string;
        input: HTMLInputElement | undefined;
    }

    let { value = $bindable(), input }: Props = $props();
    let open = $state(false);

    // Label, text to insert.
    const KEYS = [
        ['t', 't'], ['y', 'y'], ['π', 'π'], ['e', 'e'], ['x²', '^2'], ['xⁿ', '^'],
        ['√', 'sqrt('], ['|x|', 'abs('], ['sin', 'sin('], ['cos', 'cos('], ['tan', 'tan('], ['ln', 'ln('],
        ['exp', 'exp('], ['(', '('], [')', ')'], ['+', '+'], ['−', '-'], ['×', '*'], ['÷', '/'],
    ] as const;

    /** Replaces the selection, or appends when the field was never focused. */
    async function insert(text: string) {
        const start = input?.selectionStart ?? value.length;
        const end = input?.selectionEnd ?? value.length;
        value = value.slice(0, start) + text + value.slice(end);
        await tick();
        input?.focus();
        input?.setSelectionRange(start + text.length, start + text.length);
    }
</script>

<div>
    <button type="button" class="toggle" aria-expanded={open} onclick={() => (open = !open)}>
        {open ? t('Ocultar teclado') : t('Teclado matemático')}
    </button>
    {#if open}
        <div class="keys" role="group" aria-label={t('Teclado matemático')}>
            {#each KEYS as [label, text] (label)}
                <button type="button" onclick={() => insert(text)}>{label}</button>
            {/each}
        </div>
    {/if}
</div>

<style>
    .toggle {
        min-height: 36px;
        padding: 0;
        border: 0;
        color: var(--color-accent);
        background: none;
        font-size: var(--font-size-sm);
        cursor: pointer;
    }

    .keys {
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(44px, 1fr));
        gap: var(--space-1);
    }

    .keys button {
        min-height: 44px;
        border: 1px solid var(--color-border);
        border-radius: var(--radius-base);
        background: var(--color-surface);
        font-family: 'Cambria Math', Cambria, serif;
        font-size: 17px;
        cursor: pointer;
    }
</style>
