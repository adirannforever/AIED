import { translate, translateMessage, type Lang, type Params } from '../app/i18n.ts';

export type Theme = 'auto' | 'light' | 'dark';

const KEY = 'aied.prefs';

function load(): { lang: Lang; theme: Theme } {
    const prefs: { lang: Lang; theme: Theme } = { lang: 'es', theme: 'auto' };
    try {
        const stored = JSON.parse(localStorage.getItem(KEY) ?? '{}') as Record<string, unknown>;
        if (stored.lang === 'en') prefs.lang = 'en';
        if (stored.theme === 'light' || stored.theme === 'dark') prefs.theme = stored.theme;
    } catch {
        // Storage can be blocked or hold something else: the defaults are fine.
    }
    return prefs;
}

export const prefs = $state(load());

export function savePrefs(): void {
    document.documentElement.lang = prefs.lang;
    if (prefs.theme === 'auto') delete document.documentElement.dataset.theme;
    else document.documentElement.dataset.theme = prefs.theme;
    try {
        localStorage.setItem(KEY, JSON.stringify(prefs));
    } catch {
        // Not being able to remember a preference must not break the page.
    }
}

/** Text in the current language. Spanish is the source and the key. */
export const t = (es: string, params?: Params): string => translate(prefs.lang, es, params);

/** Same for messages that come from the solver or the parser. */
export const tm = (message: string): string => translateMessage(prefs.lang, message);
