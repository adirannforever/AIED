import { test } from 'vitest';
import assert from 'node:assert/strict';
import { solveEuler } from '../src/core/methods/euler.js';
import { solveHeun } from '../src/core/methods/heun.js';
import { solveRK4 } from '../src/core/methods/rk4.js';
import { observedOrder, globalError } from '../src/core/error.js';

const methods = [solveEuler, solveHeun, solveRK4];
const exponential = (t) => Math.exp(t);
const exponentialProblem = { t0: 0, y0: 1, tEnd: 1, h: 0.1 };

for (const solve of methods) {
    test(`${solve.name} matches known solution for y' = y`, () => {
        const result = solve((_t, y) => y, exponentialProblem);
        assert.equal(result.t.at(-1), 1);
        assert.ok(Math.abs(result.y.at(-1) - Math.E) < (solve === solveEuler ? 0.13 : solve === solveHeun ? 0.005 : 0.000003));
        assert.equal(result.steps.length, 10);
        assert.equal(result.y.length, result.t.length);
    });
}

test('Euler, Heun and RK4 expose expected intermediate data', () => {
    const [euler, heun, rk4] = methods.map((solve) => solve((_t, y) => y, { t0: 0, y0: 1, tEnd: 1, h: 0.1 }));
    assert.equal(typeof euler.steps[0].k1, 'number');
    assert.equal(typeof heun.steps[0].k1, 'number');
    assert.equal(typeof heun.steps[0].k2, 'number');
    assert.equal(typeof rk4.steps[0].k1, 'number');
    assert.equal(typeof rk4.steps[0].k4, 'number');
});

for (const [solve, expectedOrder, tolerance] of [[solveEuler, 1, 0.15], [solveHeun, 2, 0.15], [solveRK4, 4, 0.15]]) {
    test(`${solve.name} converges with the expected observed order`, () => {
        const f = (_t, y) => y;
        const errorH = globalError(solve(f, { t0: 0, y0: 1, tEnd: 1, h: 0.1 }), exponential);
        const errorHalfH = globalError(solve(f, { t0: 0, y0: 1, tEnd: 1, h: 0.05 }), exponential);
        const order = observedOrder(errorH, errorHalfH);
        assert.ok(Math.abs(order - expectedOrder) < tolerance, `orden observado ${order}`);
    });
}

test('methods handle a non-divisible interval and reject invalid inputs', () => {
    for (const solve of methods) {
        const result = solve((_t, y) => y, { t0: 0, y0: 1, tEnd: 1, h: 0.3 });
        assert.equal(result.t.at(-1), 1);
        assert.ok(result.steps.length >= 4);
        assert.throws(() => solve((_t, y) => y, { t0: 0, y0: 1, tEnd: 1, h: 0 }), /h/);
        assert.throws(() => solve((_t, y) => y, { t0: 0, y0: 1, tEnd: -1, h: 0.1 }), /h/);
    }
});
