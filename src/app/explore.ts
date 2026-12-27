import { createExpression, ExpressionError, METHODS, type MethodId, type SolveResult, type Step } from '../core/index.ts';
import { findExactSolution } from './reference.ts';

/** Text exactly as typed in the form. */
export interface ExploreInput {
    equation: string;
    t0: string;
    y0: string;
    tEnd: string;
    h: string;
}

export type Field = keyof ExploreInput;

/** How far the result is from the true value, and where that figure comes from. */
export type ErrorInfo =
    | { kind: 'exact'; value: number; reference: number }
    | { kind: 'estimate'; value: number }
    | { kind: 'unknown' };

export interface ExploreResult {
    method: string;
    tEnd: number;
    yEnd: number;
    steps: number;
    evaluations: number;
    error: ErrorInfo;
    /** The error is large compared with the size of the solution. */
    unreliable: boolean;
    methodId: MethodId;
    /** One row per time, including the initial condition. */
    rows: Row[];
    stepData: Step[];
    /** Curve to compare with: the exact solution, or the same method with h/2. */
    curve: { kind: 'exact' | 'halved' | 'none'; points: Point[] };
    comparison: Comparison[];
}

export interface Point {
    t: number;
    y: number;
}

export interface Row extends Point {
    index: number;
    /** Exact value at t, only when the solution is known. */
    exact?: number;
    /** Exact or estimated error at t, according to `error.kind`. */
    error?: number;
}

export interface Comparison {
    id: MethodId;
    name: string;
    order: number;
    yEnd: number;
    evaluations: number;
    error: ErrorInfo;
}

export type Outcome =
    | { ok: true; result: ExploreResult }
    | { ok: false; field?: Field; message: string };

/** The solver runs on the main thread for now, so keep it short. */
const MAX_STEPS = 100_000;

/** Above this share of the largest |y|, the figures should not be trusted. */
const UNRELIABLE = 0.1;

const NUMBER_FIELDS = { t0: 't₀', y0: 'y₀', tEnd: 't final', h: 'el paso h' } as const;

/** Too many steps, divergence, or f undefined somewhere along the way. */
const isSolveFailure = (error: unknown): error is Error => error instanceof RangeError || error instanceof ExpressionError;

export function solveExplore(input: ExploreInput, methodId: MethodId): Outcome {
    const numbers = { t0: 0, y0: 0, tEnd: 0, h: 0 };
    for (const field of Object.keys(NUMBER_FIELDS) as (keyof typeof NUMBER_FIELDS)[]) {
        const text = input[field].trim().replace(',', '.');
        const value = Number(text);
        if (!text || !Number.isFinite(value)) {
            return { ok: false, field, message: `Escribe un número en ${NUMBER_FIELDS[field]}.` };
        }
        numbers[field] = value;
    }

    let f: (t: number, y: number) => number;
    try {
        f = createExpression(input.equation);
    } catch (error) {
        if (!(error instanceof ExpressionError)) throw error;
        return { ok: false, field: 'equation', message: `${error.message} (posición ${error.position + 1})` };
    }

    const { t0, y0, tEnd, h } = numbers;
    const exact = findExactSolution(input.equation);
    const run = (id: MethodId, step: number, maxSteps: number): SolveResult =>
        METHODS[id].solve((t, [y]) => [f(t, y!)], { t0, y0: [y0], tEnd, h: step }, { maxSteps });

    /** Solves with one method and measures its error. The h/2 run is optional. */
    function measure(id: MethodId) {
        const solution = run(id, h, MAX_STEPS);
        const yEnd = solution.y.at(-1)![0]!;
        const factor = 2 ** METHODS[id].order;
        const richardson = (coarse: number, fine: number) => (Math.abs(coarse - fine) * factor) / (factor - 1);

        let halved: SolveResult | undefined;
        let error: ErrorInfo = { kind: 'unknown' };
        if (exact) {
            const reference = exact(tEnd, t0, y0);
            error = { kind: 'exact', value: Math.abs(yEnd - reference), reference };
        } else {
            try {
                halved = run(id, h / 2, 2 * MAX_STEPS);
                error = { kind: 'estimate', value: richardson(yEnd, halved.y.at(-1)![0]!) };
            } catch (problem) {
                if (!isSolveFailure(problem)) throw problem;
            }
        }
        return { solution, halved, yEnd, error, richardson };
    }

    try {
        const { solution, halved, yEnd, error, richardson } = measure(methodId);

        const rows = solution.t.map((t, index): Row => {
            const y = solution.y[index]![0]!;
            if (exact) {
                const value = exact(t, t0, y0);
                return { index, t, y, exact: value, error: Math.abs(y - value) };
            }
            // Every other point of the h/2 run falls on the same time, except after a short last step.
            const twin = index === solution.t.length - 1 ? halved?.t.length : index * 2 + 1;
            const fineT = twin === undefined ? undefined : halved?.t[twin - 1];
            const aligned = fineT !== undefined && Math.abs(fineT - t) <= Math.abs(h) * 1e-6;
            return aligned ? { index, t, y, error: richardson(y, halved!.y[twin! - 1]![0]!) } : { index, t, y };
        });

        let curve: ExploreResult['curve'] = { kind: 'none', points: [] };
        if (exact) {
            const points = Array.from({ length: 201 }, (_, i) => {
                const t = t0 + ((tEnd - t0) * i) / 200;
                return { t, y: exact(t, t0, y0) };
            });
            curve = { kind: 'exact', points };
        } else if (halved) {
            curve = { kind: 'halved', points: halved.t.map((t, i) => ({ t, y: halved.y[i]![0]! })) };
        }

        const comparison: Comparison[] = [];
        for (const method of Object.values(METHODS)) {
            try {
                const other = method.id === methodId ? { solution, yEnd, error } : measure(method.id);
                comparison.push({
                    id: method.id,
                    name: method.name,
                    order: method.order,
                    yEnd: other.yEnd,
                    evaluations: other.solution.meta.evaluations,
                    error: other.error,
                });
            } catch (problem) {
                // A less stable method may diverge where the chosen one does not.
                if (!isSolveFailure(problem)) throw problem;
            }
        }

        const size = rows.reduce((most, row) => Math.max(most, Math.abs(row.y)), 0) || 1;
        const unreliable = rows.some((row) => (row.error ?? 0) > UNRELIABLE * size);

        return {
            ok: true,
            result: {
                method: METHODS[methodId].name,
                methodId,
                tEnd,
                yEnd,
                steps: solution.steps.length,
                evaluations: solution.meta.evaluations,
                error,
                unreliable,
                rows,
                stepData: solution.steps,
                curve,
                comparison,
            },
        };
    } catch (error) {
        if (!isSolveFailure(error)) throw error;
        return { ok: false, message: error.message };
    }
}
