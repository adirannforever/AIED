import { describe, expect, it } from 'vitest';
import { solveExplore } from '../src/app/explore.ts';
import { formatError, formatValue } from '../src/app/format.ts';

const base = { equation: 't + y', t0: '0', y0: '1', tEnd: '1', h: '0.2' };

describe('solveExplore', () => {
    it('solves the default example and measures the error against the exact solution', () => {
        const outcome = solveExplore(base, 'rk4');
        expect(outcome.ok).toBe(true);
        expect(outcome.result.yEnd).toBeCloseTo(3.436502, 6);
        expect(outcome.result.steps).toBe(5);
        expect(outcome.result.evaluations).toBe(20);
        expect(outcome.result.error.kind).toBe('exact');
        expect(outcome.result.error.reference).toBeCloseTo(2 * Math.E - 2, 12);
    });

    it('recognizes a known equation whatever its spacing or parentheses', () => {
        expect(solveExplore({ ...base, equation: '(t)+y' }, 'euler').result.error.kind).toBe('exact');
    });

    it.each(['euler', 'heun', 'rk4'])('estimates the error of %s when the solution is unknown', (method) => {
        // y' = 1*y is the exponential, written so that it has no registered solution.
        const { result } = solveExplore({ ...base, equation: '1*y', h: '0.05' }, method);
        expect(result.error.kind).toBe('estimate');
        const actual = Math.abs(result.yEnd - Math.E);
        expect(result.error.value / actual).toBeGreaterThan(0.8);
        expect(result.error.value / actual).toBeLessThan(1.2);
    });

    it('accepts a decimal comma', () => {
        expect(solveExplore({ ...base, h: '0,2' }, 'rk4').result.steps).toBe(5);
    });

    it('points at the field that is wrong', () => {
        expect(solveExplore({ ...base, h: '' }, 'rk4')).toMatchObject({ ok: false, field: 'h' });
        expect(solveExplore({ ...base, y0: 'abc' }, 'rk4')).toMatchObject({ ok: false, field: 'y0' });
        expect(solveExplore({ ...base, equation: 't +' }, 'rk4')).toMatchObject({ ok: false, field: 'equation' });
    });

    it('reports problems the solver rejects', () => {
        expect(solveExplore({ ...base, h: '0' }, 'rk4').ok).toBe(false);
        expect(solveExplore({ ...base, h: '-0.2' }, 'rk4').ok).toBe(false);
        expect(solveExplore({ ...base, h: '0.000001' }, 'rk4').ok).toBe(false);
    });
});

describe('formatting', () => {
    it('uses scientific notation only when decimals would be useless', () => {
        expect(formatValue(3.4365023)).toBe('3.436502');
        expect(formatValue(0)).toBe('0.000000');
        expect(formatValue(0.0000123)).toBe('1.230000 × 10⁻⁵');
        expect(formatError(0.45992)).toBe('0.4599');
        expect(formatError(0.000061)).toBe('6.1 × 10⁻⁵');
    });
});

it('reports an equation that stops being finite during the solve', () => {
    for (const equation of ['y^2', 'ln(t - 1)', '1/t']) {
        const outcome = solveExplore({ ...base, equation, tEnd: '2', h: '0.01' }, 'rk4');
        expect(outcome.ok).toBe(false);
        expect(outcome.message).toBeTruthy();
    }
});
