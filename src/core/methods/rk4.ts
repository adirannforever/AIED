import { validateProblem, prepareSteps } from './validation.ts';
import type { Derivative, Problem, SolveOptions, SolveResult, RK4Step } from './types.ts';

export function solveRK4(f: Derivative, problem: Problem, options: SolveOptions = {}): SolveResult<RK4Step> {
    const { t0, y0, tEnd, h, maxSteps } = validateProblem(f, problem, options);
    const { t, y } = prepareSteps(t0, y0, tEnd, h, maxSteps);
    const steps: RK4Step[] = [];

    for (let index = 0; index < t.length - 1; index += 1) {
        const tN = t[index]!;
        const tNext = t[index + 1]!;
        const yN = y[index]!;
        const stepH = tNext - tN;
        const k1 = f(tN, yN);
        const k2 = f(tN + stepH / 2, yN + stepH * k1 / 2);
        const k3 = f(tN + stepH / 2, yN + stepH * k2 / 2);
        const k4 = f(tNext, yN + stepH * k3);
        const usedSlope = (k1 + 2 * k2 + 2 * k3 + k4) / 6;
        const yNext = yN + stepH * usedSlope;
        steps.push({ index, tN, tNext, yN, yNext, k1, k2, k3, k4, usedSlope, h: stepH });
        y[index + 1] = yNext;
    }

    return { t, y, steps, meta: { name: 'RK4', order: 4, evaluations: steps.length * 4 } };
}
