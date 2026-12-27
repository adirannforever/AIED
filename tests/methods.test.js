import { test } from 'vitest';
import assert from 'node:assert/strict';
import { euler, heun, rk4 } from '../src/core/methods/registry.ts';
import { observedOrder, globalError } from '../src/core/error.ts';

const methods = [euler, heun, rk4];
const growth = (_t, [y]) => [y];
const exponential = (t) => Math.exp(t);
const exponentialProblem = { t0: 0, y0: [1], tEnd: 1, h: 0.1 };

for (const [method, tolerance] of [[euler, 0.13], [heun, 0.005], [rk4, 0.000003]]) {
    test(`${method.name} matches known solution for y' = y`, () => {
        const result = method.solve(growth, exponentialProblem);
        assert.equal(result.t.at(-1), 1);
        assert.ok(Math.abs(result.y.at(-1)[0] - Math.E) < tolerance);
        assert.equal(result.steps.length, 10);
        assert.equal(result.y.length, result.t.length);
    });
}

test('each step records where the derivative was evaluated', () => {
    for (const [method, evaluations] of [[euler, 1], [heun, 2], [rk4, 4]]) {
        const result = method.solve(growth, exponentialProblem);
        const [step] = result.steps;
        assert.equal(step.stages.length, evaluations);
        assert.equal(result.meta.evaluations, evaluations * result.steps.length);
        assert.equal(step.yNext[0], step.y[0] + step.h * step.slope[0]);
    }
    // Heun's second stage is the Euler predictor.
    const [step] = heun.solve(growth, exponentialProblem).steps;
    assert.deepEqual(step.stages[1], { t: 0.1, y: [1.1], slope: [1.1] });
});

for (const [method, expectedOrder] of [[euler, 1], [heun, 2], [rk4, 4]]) {
    test(`${method.name} converges with the expected observed order`, () => {
        const errorH = globalError(method.solve(growth, exponentialProblem), exponential);
        const errorHalfH = globalError(method.solve(growth, { ...exponentialProblem, h: 0.05 }), exponential);
        const order = observedOrder(errorH, errorHalfH);
        assert.ok(Math.abs(order - expectedOrder) < 0.15, `orden observado ${order}`);
    });

    // Harmonic oscillator x'' = -x written as a system; the exact solution is (cos t, -sin t).
    test(`${method.name} keeps its order on a system`, () => {
        const oscillator = (_t, [x, v]) => [v, -x];
        const exact = (t) => [Math.cos(t), -Math.sin(t)];
        const problem = { t0: 0, y0: [1, 0], tEnd: 2, h: 0.02 };
        const order = observedOrder(
            globalError(method.solve(oscillator, problem), exact),
            globalError(method.solve(oscillator, { ...problem, h: 0.01 }), exact),
        );
        assert.ok(Math.abs(order - expectedOrder) < 0.15, `orden observado ${order}`);
    });
}

test('methods do not modify the initial value', () => {
    const y0 = [1];
    const result = rk4.solve(growth, { ...exponentialProblem, y0 });
    assert.notEqual(result.y[0], y0);
    assert.deepEqual(y0, [1]);
});

test('methods handle a non-divisible interval and reject invalid inputs', () => {
    for (const method of methods) {
        const result = method.solve(growth, { ...exponentialProblem, h: 0.3 });
        assert.equal(result.t.at(-1), 1);
        assert.ok(result.steps.length >= 4);
        assert.throws(() => method.solve(growth, { ...exponentialProblem, h: 0 }), /h/);
        assert.throws(() => method.solve(growth, { ...exponentialProblem, tEnd: -1 }), /h/);
        assert.throws(() => method.solve(growth, { ...exponentialProblem, y0: [] }), /vector/);
        assert.throws(() => method.solve(growth, { ...exponentialProblem, y0: [NaN] }), /vector/);
        assert.throws(() => method.solve(() => [1, 2], exponentialProblem), /componentes/);
    }
});

test('maxSteps limits every method and can be raised', () => {
    for (const method of methods) {
        assert.throws(() => method.solve(growth, exponentialProblem, { maxSteps: 5 }), /5 pasos/);
    }
    const long = euler.solve(() => [0], { t0: 0, y0: [1], tEnd: 1_000_001, h: 1 }, { maxSteps: 2_000_000 });
    assert.equal(long.steps.length, 1_000_001);
});

test('stops with a readable error when the solution overflows', () => {
    for (const method of methods) {
        // f stays finite while the accumulated state does not.
        assert.throws(() => method.solve(() => [1e308], { t0: 0, y0: [1e308], tEnd: 3, h: 1 }), /divergió/);
    }
});
