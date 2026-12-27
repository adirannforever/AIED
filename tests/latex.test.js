import { test } from 'vitest';
import assert from 'node:assert/strict';
import { parse } from '../src/core/parser/parser.ts';
import { toLatex } from '../src/core/parser/latex.ts';

const latex = (source, values) => toLatex(parse(source), values);

test('renders operators, functions and constants', () => {
    assert.equal(latex('t + 2*y'), 't + 2 \\cdot y');
    assert.equal(latex('y/(1+t)'), '\\frac{y}{1 + t}');
    assert.equal(latex('sqrt(abs(y))'), '\\sqrt{\\left|y\\right|}');
    assert.equal(latex('sen(pi*x)'), '\\sin\\left(\\pi \\cdot x\\right)');
});

test('adds parentheses only where the meaning needs them', () => {
    assert.equal(latex('(t+1)*y'), '\\left(t + 1\\right) \\cdot y');
    assert.equal(latex('t-(y-1)'), 't - \\left(y - 1\\right)');
    assert.equal(latex('t+(y+1)'), 't + y + 1');
    assert.equal(latex('-y^2'), '-{y}^{2}');
    assert.equal(latex('(-y)^2'), '{\\left(-y\\right)}^{2}');
    assert.equal(latex('t+(-y)'), 't + \\left(-y\\right)');
});

test('substitutes the values of a step', () => {
    assert.equal(latex('t + y', { t: 0.2, y: 1.21 }), '0.2 + 1.21');
    assert.equal(latex('t - y', { t: 1, y: -2 }), '1 - \\left(-2\\right)');
    assert.equal(latex('y^2', { y: -3 }), '{\\left(-3\\right)}^{2}');
    assert.equal(latex('2*y', { y: 1e-9 }), '2 \\cdot 1 \\times 10^{-9}');
});
