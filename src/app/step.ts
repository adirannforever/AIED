import type { MethodId, Step } from '../core/index.ts';

/** One slope measured inside a step: k = f(t, y). */
export interface Slope {
    name: string;
    where: string;
    t: number;
    y: number;
    k: number;
}

export interface StepExplanation {
    slopes: Slope[];
    general: string;
    numbers: string;
    result: string;
}

const SUB = '₀₁₂₃₄₅₆₇₈₉';
export const subscript = (value: number): string => [...String(value)].map((digit) => SUB[Number(digit)] ?? digit).join('');

const WHERE: Record<MethodId, string[]> = {
    euler: ['al inicio'],
    heun: ['al inicio', 'al final, estimada'],
    rk4: ['al inicio', 'a la mitad, con k₁', 'a la mitad, con k₂', 'al final, con k₃'],
};

/** Rounded for reading; negative numbers go in parentheses inside a formula. */
export function short(value: number): string {
    const size = Math.abs(value);
    const text = size !== 0 && (size >= 1e6 || size < 1e-3) ? value.toExponential(3) : value.toFixed(4);
    return value < 0 ? `(${text})` : text;
}

export function explainStep(method: MethodId, step: Step): StepExplanation {
    const slopes = step.stages.map((stage, i) => ({
        name: `k${subscript(i + 1)}`,
        where: WHERE[method][i] ?? '',
        t: stage.t,
        y: stage.y[0]!,
        k: stage.slope[0]!,
    }));
    const [k1 = '', k2 = '', k3 = '', k4 = ''] = slopes.map((slope) => short(slope.k));
    const h = short(step.h);
    const [rule, values] = {
        euler: ['h · k₁', `${h} · ${k1}`],
        heun: ['h/2 · (k₁ + k₂)', `${h}/2 · (${k1} + ${k2})`],
        rk4: ['h/6 · (k₁ + 2k₂ + 2k₃ + k₄)', `${h}/6 · (${k1} + 2·${k2} + 2·${k3} + ${k4})`],
    }[method] as [string, string];

    return {
        slopes,
        general: `y${subscript(step.index + 1)} = y${subscript(step.index)} + ${rule}`,
        numbers: `= ${short(step.y[0]!)} + ${values}`,
        result: `= ${short(step.yNext[0]!)}`,
    };
}
