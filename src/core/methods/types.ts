export type Derivative = (t: number, y: number) => number;

export interface Problem {
    t0: number;
    y0: number;
    tEnd: number;
    h: number;
}

export interface SolveOptions {
    maxSteps?: number;
}

export interface Step {
    index: number;
    tN: number;
    tNext: number;
    yN: number;
    yNext: number;
    k1: number;
    usedSlope: number;
    h: number;
}

export interface HeunStep extends Step {
    predictor: number;
    k2: number;
}

export interface RK4Step extends Step {
    k2: number;
    k3: number;
    k4: number;
}

export interface SolveResult<S extends Step = Step> {
    t: number[];
    y: number[];
    steps: S[];
    meta: { name: string; order: number; evaluations: number };
}
