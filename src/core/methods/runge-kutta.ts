import { validateProblem, prepareTimes } from './validation.ts';
import type { Method, MethodId, Stage, Step, Vec } from './types.ts';

/** Butcher tableau of an explicit method. The weights are `b[i] / divisor`. */
export interface Tableau {
    id: MethodId;
    name: string;
    order: number;
    c: number[];
    a: number[][];
    b: number[];
    divisor: number;
}

/** Sum of weights[i] * slopes[i] for one component. */
function combine(weights: number[], stages: Stage[], component: number): number {
    let sum = 0;
    weights.forEach((weight, index) => {
        if (weight !== 0) sum += weight * stages[index]!.slope[component]!;
    });
    return sum;
}

export function explicitRungeKutta({ id, name, order, c, a, b, divisor }: Tableau): Method {
    return {
        id,
        name,
        order,
        solve(f, problem, options = {}) {
            const { t0, y0, tEnd, h, maxSteps } = validateProblem(f, problem, options);
            const t = prepareTimes(t0, tEnd, h, maxSteps);
            const y: Vec[] = [[...y0]];
            const steps: Step[] = [];

            for (let index = 0; index < t.length - 1; index += 1) {
                const tN = t[index]!;
                const tNext = t[index + 1]!;
                const stepH = tNext - tN;
                const yN = y[index]!;
                const stages: Stage[] = [];

                c.forEach((node, stage) => {
                    // c = 1 uses the grid point itself to avoid a rounding drift.
                    const stageT = node === 1 ? tNext : tN + stepH * node;
                    const stageY = yN.map((value, k) => value + stepH * combine(a[stage]!, stages, k));
                    const slope = f(stageT, stageY);
                    if (slope.length !== y0.length) throw new TypeError(`f debe devolver ${y0.length} componentes.`);
                    stages.push({ t: stageT, y: stageY, slope });
                });

                const slope = yN.map((_value, k) => combine(b, stages, k) / divisor);
                const yNext = yN.map((value, k) => value + stepH * slope[k]!);
                if (!yNext.every(Number.isFinite)) throw new RangeError(`La solución divergió en t = ${tNext}; prueba un h más pequeño o un intervalo más corto.`);
                steps.push({ index, t: tN, tNext, h: stepH, y: yN, yNext, stages, slope });
                y.push(yNext);
            }

            return { t, y, steps, meta: { id, name, order, evaluations: steps.length * c.length } };
        },
    };
}
