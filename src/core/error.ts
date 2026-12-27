import type { SolveResult, Vec } from './methods/types.ts';

/** A scalar solution may return a plain number. */
type Exact = (t: number) => number | Vec;

/** Error at every grid point: the largest difference over the components. */
export function absoluteError(result: SolveResult, exactSolution: Exact): number[] {
    if (!result || !Array.isArray(result.t) || !Array.isArray(result.y)) throw new TypeError('Resultado numérico inválido.');
    return result.t.map((t, index) => {
        const value = exactSolution(t);
        const exact = Array.isArray(value) ? value : [value];
        return Math.max(...result.y[index]!.map((component, k) => Math.abs(component - exact[k]!)));
    });
}

export function globalError(result: SolveResult, exactSolution: Exact): number {
    const errors = absoluteError(result, exactSolution);
    return errors.length ? Math.max(...errors) : 0;
}

export function observedOrder(errorH: number, errorHalfH: number): number {
    if (!(errorH > 0) || !(errorHalfH > 0)) return 0;
    return Math.log(errorH / errorHalfH) / Math.log(2);
}
