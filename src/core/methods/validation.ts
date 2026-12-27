import type { Derivative, Problem, SolveOptions } from './types.ts';

export function validateProblem(f: Derivative, problem: Problem, options: SolveOptions = {}): Problem & { maxSteps: number } {
    if (typeof f !== 'function') throw new TypeError('f debe ser una función.');
    if (!problem || typeof problem !== 'object') throw new TypeError('El problema debe ser un objeto.');
    const { t0, y0, tEnd, h } = problem;
    if (![t0, tEnd, h].every(Number.isFinite)) throw new RangeError('Todos los parámetros deben ser números finitos.');
    if (!Array.isArray(y0) || y0.length === 0 || !y0.every(Number.isFinite)) throw new RangeError('El valor inicial debe ser un vector de números finitos.');
    if (h === 0) throw new RangeError('El tamaño de paso h no puede ser cero.');
    if ((tEnd - t0) * h < 0) throw new RangeError('h debe apuntar en dirección de tEnd.');
    const maxSteps = options.maxSteps ?? 1_000_000;
    const estimated = Math.ceil(Math.abs((tEnd - t0) / h));
    if (!Number.isFinite(estimated) || estimated > maxSteps) throw new RangeError(`El cálculo excedería el límite de ${maxSteps} pasos.`);
    return { t0, y0, tEnd, h, maxSteps };
}

export function prepareTimes(t0: number, tEnd: number, h: number, maxSteps: number): number[] {
    const t: number[] = [];
    t.push(t0);
    let currentT = t0;
    let steps = 0;
    while ((h > 0 && currentT < tEnd) || (h < 0 && currentT > tEnd)) {
        steps += 1;
        if (steps > maxSteps) throw new RangeError(`El cálculo excedería el límite de ${maxSteps} pasos.`);
        const nextT = steps === Math.ceil(Math.abs((tEnd - t0) / h)) ? tEnd : currentT + h;
        if ((h > 0 && nextT > tEnd) || (h < 0 && nextT < tEnd)) currentT = tEnd;
        else currentT = nextT;
        t.push(currentT);
    }
    return t;
}
