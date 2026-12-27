import { readFileSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { EXAMPLES } from '../src/app/examples.ts';
import { solveExplore } from '../src/app/explore.ts';
import { EN, translateMessage } from '../src/app/i18n.ts';
import { convergence, LESSONS } from '../src/app/lessons.ts';
import { GLOSSARY, SYNTAX } from '../src/app/reference-content.ts';
import { fromQuery, toQuery } from '../src/app/url.ts';

const base = EXAMPLES[0].input;

describe('reliability warning', () => {
    it('flags an unstable run and a coarse one, not a good one', () => {
        const solve = (changes, method) => solveExplore({ ...base, ...changes }, method).result.unreliable;
        for (const method of ['euler', 'heun', 'rk4']) expect(solve({ equation: '-15*y', tEnd: '2', h: '0.2' }, method)).toBe(true);
        expect(solve({ equation: '-50*y', tEnd: '2', h: '0.1' }, 'rk4')).toBe(true);
        expect(solve({}, 'rk4')).toBe(false);
        expect(solve({ equation: '-15*y', tEnd: '2', h: '0.01' }, 'rk4')).toBe(false);
    });
});

describe('examples', () => {
    it('all solve, and only the unstable one is flagged', () => {
        for (const { id, input, method } of EXAMPLES) {
            const outcome = solveExplore(input, method);
            expect(outcome.ok, id).toBe(true);
            expect(outcome.result.unreliable, id).toBe(id === 'unstable');
        }
    });

    it('cover every lesson', () => {
        for (const lesson of LESSONS) expect(EXAMPLES.map((e) => e.id)).toContain(lesson.example);
    });
});

it('halving h divides the error by about 2^order, as the lesson says', () => {
    const rows = convergence();
    const [a, b] = rows.slice(-2);
    expect(a.euler / b.euler).toBeCloseTo(2, 0);
    expect(a.heun / b.heun).toBeCloseTo(4, 0);
    expect(Math.abs(a.rk4 / b.rk4 - 16)).toBeLessThan(1);
});

describe('shared links', () => {
    it('round-trip the problem and the method', () => {
        const input = { equation: 't + y^2', t0: '0', y0: '1', tEnd: '0.5', h: '0.1' };
        expect(fromQuery(toQuery(input, 'heun'), base, 'rk4')).toEqual({ input, method: 'heun' });
    });

    it('ignore unknown methods and oversized values', () => {
        expect(fromQuery(`?m=magic&f=${'y'.repeat(500)}`, base, 'rk4')).toEqual({ input: base, method: 'rk4' });
    });
});

describe('English', () => {
    it('has a translation for every text the interface asks for', () => {
        const missing = [];
        for (const file of readdirSync('src/ui').filter((name) => name.endsWith('.svelte'))) {
            const source = readFileSync(`src/ui/${file}`, 'utf8');
            for (const match of source.matchAll(/\bt\('((?:[^'\\]|\\.)*)'/g)) if (!(match[1] in EN)) missing.push(match[1]);
        }
        const content = [
            ...EXAMPLES.map((e) => e.label),
            ...LESSONS.flatMap((l) => [l.title, ...l.body]),
            ...SYNTAX.map(([, meaning]) => meaning),
            ...GLOSSARY.flat(),
        ];
        expect([...missing, ...content.filter((text) => !(text in EN))]).toEqual([]);
    });

    it('rewrites solver and parser messages', () => {
        const message = (changes) => translateMessage('en', solveExplore({ ...base, ...changes }, 'rk4').message);
        expect(message({ equation: 'y + z' })).toBe('Unknown symbol: “z”. (position 5)');
        expect(message({ tEnd: 'abc' })).toBe('Type a number in end t.');
        expect(message({ h: '0' })).toBe('The step size h cannot be zero.');
        expect(message({ h: '-0.1' })).toBe('h must point from the start towards the end.');
        expect(message({ equation: '1/t' })).toBe('Division by zero.');
    });
});
