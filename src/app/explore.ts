import { createExpression, ExpressionError, METHODS, type MethodId } from '../core/index.ts';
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
}

export type Outcome =
    | { ok: true; result: ExploreResult }
    | { ok: false; field?: Field; message: string };

/** The solver runs on the main thread for now, so keep it short. */
const MAX_STEPS = 100_000;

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
    const method = METHODS[methodId];
    const run = (step: number, maxSteps: number) =>
        method.solve((t, [y]) => [f(t, y!)], { t0, y0: [y0], tEnd, h: step }, { maxSteps });

    try {
        const solution = run(h, MAX_STEPS);
        const yEnd = solution.y.at(-1)![0]!;

        let error: ErrorInfo;
        const exact = findExactSolution(input.equation);
        if (exact) {
            const reference = exact(tEnd, t0, y0);
            error = { kind: 'exact', value: Math.abs(yEnd - reference), reference };
        } else {
            error = estimateError(() => run(h / 2, 2 * MAX_STEPS).y.at(-1)![0]!, yEnd, method.order);
        }

        return {
            ok: true,
            result: {
                method: method.name,
                tEnd,
                yEnd,
                steps: solution.steps.length,
                evaluations: solution.meta.evaluations,
                error,
            },
        };
    } catch (error) {
        if (!isSolveFailure(error)) throw error;
        return { ok: false, message: error.message };
    }
}

/**
 * Richardson estimate: halving h divides the error of a method of order p by
 * about 2^p, so the difference between both runs reveals the error of the first.
 */
function estimateError(solveHalved: () => number, yEnd: number, order: number): ErrorInfo {
    try {
        const factor = 2 ** order;
        return { kind: 'estimate', value: (Math.abs(yEnd - solveHalved()) * factor) / (factor - 1) };
    } catch (error) {
        if (!isSolveFailure(error)) throw error;
        return { kind: 'unknown' };
    }
}
