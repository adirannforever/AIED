/** State of the system. A single equation is a vector of length 1. */
export type Vec = number[];

export type Derivative = (t: number, y: Vec) => Vec;

export interface Problem {
    t0: number;
    y0: Vec;
    tEnd: number;
    h: number;
}

export interface SolveOptions {
    maxSteps?: number;
}

/** One evaluation of the derivative inside a step. */
export interface Stage {
    t: number;
    y: Vec;
    slope: Vec;
}

export interface Step {
    index: number;
    t: number;
    tNext: number;
    h: number;
    y: Vec;
    yNext: Vec;
    stages: Stage[];
    /** Weighted average of the stage slopes: yNext = y + h · slope. */
    slope: Vec;
}

export interface SolveResult {
    t: number[];
    y: Vec[];
    steps: Step[];
    meta: { id: MethodId; name: string; order: number; evaluations: number };
}

export type MethodId = 'euler' | 'heun' | 'rk4';

export interface Method {
    id: MethodId;
    name: string;
    order: number;
    solve(f: Derivative, problem: Problem, options?: SolveOptions): SolveResult;
}
