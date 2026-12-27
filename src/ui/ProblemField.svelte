<script lang="ts">
    interface Props {
        label: string;
        value: string;
        error?: string | undefined;
        numeric?: boolean;
        large?: boolean;
        element?: HTMLInputElement | undefined;
    }

    let { label, value = $bindable(), error, numeric = false, large = false, element = $bindable() }: Props = $props();
    const id = $props.id();
</script>

<div class="field">
    <label for={id}>{label}</label>
    <input
        {id}
        bind:value
        bind:this={element}
        class={{ large }}
        type="text"
        inputmode={numeric ? 'decimal' : 'text'}
        autocomplete="off"
        autocapitalize="off"
        spellcheck="false"
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? `${id}-error` : undefined}
    />
    {#if error}
        <p id="{id}-error" role="alert">⚠ {error}</p>
    {/if}
</div>

<style>
    .field {
        display: flex;
        flex-direction: column;
        gap: var(--space-1);
        font-size: var(--font-size-sm);
    }

    input {
        width: 100%;
        min-height: 44px;
        padding: 0 var(--space-3);
        border: 1px solid var(--color-border-strong);
        border-radius: var(--radius-base);
        background: var(--color-surface);
        font-family: 'Cambria Math', Cambria, serif;
        font-size: 18px;
    }

    input.large {
        font-size: 22px;
    }

    input[aria-invalid] {
        border: 2px solid var(--color-error);
    }

    p {
        margin: 0;
        color: var(--color-error);
    }
</style>
