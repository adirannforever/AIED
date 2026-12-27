import { parse, toLatex } from '../core/index.ts';

/** Exact solution y(t) for the initial condition y(t0) = y0. */
export type ExactSolution = (t: number, t0: number, y0: number) => number;

export interface Reference {
    equation: string;
    solution: ExactSolution;
}

const REFERENCES: Reference[] = [
    { equation: 't + y', solution: (t, t0, y0) => (y0 + t0 + 1) * Math.exp(t - t0) - t - 1 },
    { equation: 'y', solution: (t, t0, y0) => y0 * Math.exp(t - t0) },
    { equation: '-y', solution: (t, t0, y0) => y0 * Math.exp(t0 - t) },
    { equation: '2*t', solution: (t, t0, y0) => y0 + t * t - t0 * t0 },
];

/** Spacing and redundant parentheses do not change the key. */
const keyOf = (equation: string): string => toLatex(parse(equation));

export function findExactSolution(equation: string): ExactSolution | undefined {
    const key = keyOf(equation);
    return REFERENCES.find((reference) => keyOf(reference.equation) === key)?.solution;
}
