import type { Derivative, Problem, SolveOptions } from './types.ts';

export function validateProblem(f: Derivative, problem: Problem, options: SolveOptions = {}): Problem & { maxSteps: number } {
    if (typeof f !== 'function') throw new TypeError('f debe ser una función.');
    if (!problem || typeof problem !== 'object') throw new TypeError('El problema debe ser un objeto.');
    const { t0, y0, tEnd, h } = problem;
    if (![t0, y0, tEnd, h].every(Number.isFinite)) throw new RangeError('Todos los parámetros deben ser números finitos.');
    if (h === 0) throw new RangeError('El tamaño de paso h no puede ser cero.');
    if ((tEnd - t0) * h < 0) throw new RangeError('h debe apuntar en dirección de tEnd.');
    const maxSteps = options.maxSteps ?? 1_000_000;
    const estimated = Math.ceil(Math.abs((tEnd - t0) / h));
    if (!Number.isFinite(estimated) || estimated > maxSteps) throw new RangeError(`El cálculo excedería el límite de ${maxSteps} pasos.`);
    return { t0, y0, tEnd, h, maxSteps };
}

export function prepareSteps(t0: number, y0: number, tEnd: number, h: number, maxSteps: number): { t: number[]; y: number[] } {
    const t: number[] = [];
    const y: number[] = [];
    t.push(t0);
    y.push(y0);
    let currentT = t0;
    let steps = 0;
    while ((h > 0 && currentT < tEnd) || (h < 0 && currentT > tEnd)) {
        steps += 1;
        if (steps > maxSteps) throw new RangeError(`El cálculo excedería el límite de ${maxSteps} pasos.`);
        const nextT = steps === Math.ceil(Math.abs((tEnd - t0) / h)) ? tEnd : currentT + h;
        if ((h > 0 && nextT > tEnd) || (h < 0 && nextT < tEnd)) currentT = tEnd;
        else currentT = nextT;
        t.push(currentT);
        y.push(y0);
    }
    return { t, y };
}
