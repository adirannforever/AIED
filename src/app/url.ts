import type { MethodId } from '../core/index.ts';
import type { ExploreInput } from './explore.ts';

const KEYS = { equation: 'f', t0: 't0', y0: 'y0', tEnd: 't', h: 'h' } as const;
const METHOD_IDS: readonly string[] = ['euler', 'heun', 'rk4'];
const MAX_LENGTH = 200;

/** The problem and the method as a query string, so a result can be shared. */
export function toQuery(input: ExploreInput, method: MethodId): string {
    const params = new URLSearchParams();
    for (const [field, key] of Object.entries(KEYS)) params.set(key, input[field as keyof ExploreInput]);
    params.set('m', method);
    return `?${params}`;
}

/** Reads a shared link. Anything missing keeps the default; long values are ignored. */
export function fromQuery(query: string, defaults: ExploreInput, fallback: MethodId): { input: ExploreInput; method: MethodId } {
    const params = new URLSearchParams(query);
    const input = { ...defaults };
    for (const [field, key] of Object.entries(KEYS)) {
        const value = params.get(key);
        if (value !== null && value.length <= MAX_LENGTH) input[field as keyof ExploreInput] = value;
    }
    const method = params.get('m');
    return { input, method: method !== null && METHOD_IDS.includes(method) ? (method as MethodId) : fallback };
}
