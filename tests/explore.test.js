import { describe, expect, it } from 'vitest';
import { solveExplore } from '../src/app/explore.ts';
import { formatError, formatEstimate, formatValue } from '../src/app/format.ts';
import { explainStep } from '../src/app/step.ts';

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

describe('data for the plots and the tables', () => {
    it('returns one row per time with the exact value and error', () => {
        const { result } = solveExplore(base, 'rk4');
        expect(result.rows).toHaveLength(6);
        expect(result.rows[3].y).toBeCloseTo(2.044213, 6);
        expect(result.rows[3].error).toBeCloseTo(Math.abs(result.rows[3].y - result.rows[3].exact), 15);
        expect(result.curve.kind).toBe('exact');
    });

    it('estimates the error of every row, also after a short last step', () => {
        for (const h of ['0.1', '0.3']) {
            const { result } = solveExplore({ ...base, equation: '1*y', h }, 'heun');
            expect(result.curve.kind).toBe('halved');
            expect(result.rows.at(-1).error).toBeGreaterThan(0);
            expect(result.rows[1].error).toBeGreaterThan(0);
        }
    });

    it('compares the three methods on the same problem', () => {
        const { result } = solveExplore(base, 'euler');
        expect(result.comparison.map((row) => [row.id, row.evaluations])).toEqual([['euler', 5], ['heun', 10], ['rk4', 20]]);
        expect(result.comparison[2].yEnd).toBeCloseTo(3.436502, 6);
    });

    it('explains a step with its slopes and formula', () => {
        const { result } = solveExplore(base, 'rk4');
        const step = explainStep('rk4', result.stepData[2]);
        expect(step.slopes.map((s) => s.k.toFixed(4))).toEqual(['1.9836', '2.2820', '2.3118', '2.6460']);
        expect(step.general).toBe('y₃ = y₂ + h/6 · (k₁ + 2k₂ + 2k₃ + k₄)');
        expect(step.result).toBe('= 2.0442');
    });
});

it('reports an equation that stops being finite during the solve', () => {
    for (const equation of ['y^2', 'ln(t - 1)', '1/t']) {
        const outcome = solveExplore({ ...base, equation, tEnd: '2', h: '0.01' }, 'rk4');
        expect(outcome.ok).toBe(false);
        expect(outcome.message).toBeTruthy();
    }
});

it('does not present rounding noise as an error estimate', () => {
    expect(formatEstimate(2.5e-15, 0.147593)).toBe('menor que 1.0 × 10⁻¹²');
    expect(formatEstimate(2.6e-7, 1.6487)).toBe('2.6 × 10⁻⁷');
});
