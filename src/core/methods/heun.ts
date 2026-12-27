import { validateProblem, prepareSteps } from './validation.ts';
import type { Derivative, Problem, SolveOptions, SolveResult, HeunStep } from './types.ts';

export function solveHeun(f: Derivative, problem: Problem, options: SolveOptions = {}): SolveResult<HeunStep> {
    const { t0, y0, tEnd, h, maxSteps } = validateProblem(f, problem, options);
    const { t, y } = prepareSteps(t0, y0, tEnd, h, maxSteps);
    const steps: HeunStep[] = [];

    for (let index = 0; index < t.length - 1; index += 1) {
        const yN = y[index]!;
        const stepH = t[index + 1]! - t[index]!;
        const k1 = f(t[index]!, yN);
        const predictor = yN + stepH * k1;
        const k2 = f(t[index + 1]!, predictor);
        const usedSlope = (k1 + k2) / 2;
        const yNext = yN + stepH * usedSlope;
        steps.push({ index, tN: t[index]!, tNext: t[index + 1]!, yN, yNext, predictor, k1, k2, usedSlope, h: stepH });
        y[index + 1] = yNext;
    }

    return { t, y, steps, meta: { name: 'Heun', order: 2, evaluations: steps.length * 2 } };
}
