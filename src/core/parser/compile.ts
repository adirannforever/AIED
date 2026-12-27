import { CONSTANTS, FUNCTIONS, type Node } from './ast.ts';
import { ExpressionError } from './errors.ts';

export type Expression = (t: number, y?: number) => number;
type Evaluator = (t: number, y: number) => number;

/** Turns the tree into closures once, so solvers do not walk it on every step. */
function build(node: Node): Evaluator {
    switch (node.type) {
        case 'number': {
            const { value } = node;
            return () => value;
        }
        case 'constant': {
            const value = CONSTANTS[node.name];
            return () => value;
        }
        case 'variable':
            return node.name === 'y' ? (_t, y) => y : (t) => t;
        case 'negate': {
            const argument = build(node.argument);
            return (t, y) => -argument(t, y);
        }
        case 'call': {
            const argument = build(node.argument);
            const fn = FUNCTIONS[node.name];
            const { position } = node;
            return (t, y) => {
                const value = argument(t, y);
                if (!Number.isFinite(value)) throw new ExpressionError('La función recibió un valor no finito.', position);
                return fn(value);
            };
        }
        case 'binary': {
            const left = build(node.left);
            const right = build(node.right);
            const { position } = node;
            switch (node.operator) {
                case '+': return (t, y) => left(t, y) + right(t, y);
                case '-': return (t, y) => left(t, y) - right(t, y);
                case '*': return (t, y) => left(t, y) * right(t, y);
                case '^': return (t, y) => Math.pow(left(t, y), right(t, y));
                case '/': return (t, y) => {
                    const divisor = right(t, y);
                    if (divisor === 0) throw new ExpressionError('División entre cero.', position);
                    return left(t, y) / divisor;
                };
            }
        }
    }
}

export function compile(node: Node, end = 0): Expression {
    const evaluate = build(node);
    return (t, y = 0) => {
        const value = evaluate(t, y);
        if (!Number.isFinite(value)) throw new ExpressionError('La expresión produjo un valor no finito (NaN o infinito).', end);
        return value;
    };
}
