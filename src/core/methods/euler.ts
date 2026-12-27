import { validateProblem, prepareSteps } from './validation.ts';
import type { Derivative, Problem, SolveOptions, SolveResult, Step } from './types.ts';

export function solveEuler(f: Derivative, problem: Problem, options: SolveOptions = {}): SolveResult<Step> {
    const { t0, y0, tEnd, h, maxSteps } = validateProblem(f, problem, options);
    const { t, y } = prepareSteps(t0, y0, tEnd, h, maxSteps);
    const steps: Step[] = [];

    for (let index = 0; index < t.length - 1; index += 1) {
        const yN = y[index]!;
        const stepH = t[index + 1]! - t[index]!;
        const k1 = f(t[index]!, yN);
        const yNext = yN + stepH * k1;
        steps.push({ index, tN: t[index]!, tNext: t[index + 1]!, yN, yNext, k1, usedSlope: k1, h: stepH });
        y[index + 1] = yNext;
    }

    return { t, y, steps, meta: { name: 'Euler', order: 1, evaluations: steps.length } };
}
