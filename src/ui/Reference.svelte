<script lang="ts">
    import { GLOSSARY, METHOD_CARDS, SYNTAX } from '../app/reference-content.ts';
    import { t } from './prefs.svelte.ts';
</script>

<main>
    <h1>{t('Referencia')}</h1>

    <h2>{t('Métodos')}</h2>
    {#each METHOD_CARDS as method (method.name)}
        <section>
            <h3>{method.name}</h3>
            <p class="muted">{t('Orden {order}. Evaluaciones de f por paso: {count}.', { order: method.order, count: method.evaluations })}</p>
            <div class="formula">
                {#each method.formula as line (line)}<div>{line}</div>{/each}
            </div>
        </section>
    {/each}

    <h2>{t('Cómo escribir la ecuación')}</h2>
    <dl>
        {#each SYNTAX as [term, meaning] (term)}
            <dt class="formula">{term}</dt>
            <dd>{t(meaning)}</dd>
        {/each}
    </dl>

    <h2>{t('Glosario')}</h2>
    <dl>
        {#each GLOSSARY as [term, meaning] (term)}
            <dt>{t(term)}</dt>
            <dd>{t(meaning)}</dd>
        {/each}
    </dl>

    <h2>{t('Acerca de')}</h2>
    <p>{t('AIED nació como proyecto escolar en la Universidad Tecnológica de Tabasco (UTTAB), con el catedrático Juan Gabriel Vargas Franco.')}</p>
    <p>{t('Equipo original: Joshua Emmanuel Vázquez Mayo, Kevin, Emiliano, Bruno, Rodolfo y Oliver.')}</p>
</main>

<style>
    main {
        max-width: 72ch;
        margin: 0 auto;
        padding: var(--space-5) var(--space-4) var(--space-7);
        line-height: 1.6;
    }

    h3 {
        margin-bottom: 0;
    }

    .muted {
        margin: 0;
        color: var(--color-text-muted);
        font-size: var(--font-size-sm);
    }

    .formula {
        font-family: 'Cambria Math', Cambria, serif;
        font-size: 18px;
        overflow-wrap: anywhere;
    }

    dt {
        font-weight: 700;
    }

    dt.formula {
        font-weight: 400;
    }

    dd {
        margin: 0 0 var(--space-3);
    }
</style>
