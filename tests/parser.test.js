import { test } from 'vitest';
import assert from 'node:assert/strict';
import { createExpression, ExpressionError } from '../src/core/parser/parser.ts';

test('evaluates arithmetic, variables and precedence', () => {
    const expression = createExpression('t^2 + 2*y + sin(pi/2)');
    assert.equal(expression(3, 4), 18);
});

test('supports supported functions and constants', () => {
    assert.equal(createExpression('exp(0)')(0, 0), 1);
    assert.equal(createExpression('ln(e)')(0, 0), 1);
    assert.equal(createExpression('sqrt(abs(-9))')(0, 0), 3);
    assert.equal(createExpression('cos(0)')(0, 0), 1);
});

test('accepts Spanish keyboard aliases', () => {
    assert.equal(createExpression('sen(pi/2)')(0, 0), 1);
    assert.ok(Math.abs(createExpression('tg(pi/4)')(0, 0) - 1) < 1e-12);
});

test('rejects unknown symbols and malicious JavaScript', () => {
    for (const source of ['window.alert(1)', 'constructor.constructor("return 1")()', '2 ** 3', 'while(true){}']) {
        assert.throws(() => createExpression(source), ExpressionError);
    }
});

test('reports division by zero and empty expressions', () => {
    assert.throws(() => createExpression('1/0')(0, 0), ExpressionError);
    assert.throws(() => createExpression(''), ExpressionError);
});

test('does not treat object prototype names as functions', () => {
    for (const source of ['constructor(1)', '__proto__(1)']) {
        assert.throws(() => createExpression(source), ExpressionError);
    }
});
