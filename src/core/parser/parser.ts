import { CONSTANTS, FUNCTIONS, type ConstantName, type FunctionName, type Node } from './ast.ts';
import { compile, type Expression } from './compile.ts';
import { ExpressionError } from './errors.ts';
import { tokenize, type Token, type TokenType } from './lexer.ts';

export { ExpressionError } from './errors.ts';
export type { Expression } from './compile.ts';

/** Spanish names used by the on-screen keypad. */
const ALIASES: Record<string, FunctionName> = { sen: 'sin', tg: 'tan' };

/** Bounds the recursion depth of the parser and the compiled function. */
const MAX_LENGTH = 500;

const isKeyOf = <T extends object>(object: T, key: string): key is string & keyof T => Object.hasOwn(object, key);

/**
 * Recursive descent parser. From lowest to highest precedence:
 * sum, product, unary sign, power (right associative), primary.
 */
export function parse(source: string): Node {
    if (typeof source !== 'string') throw new ExpressionError('La expresión debe ser texto.', 0);
    if (!source.trim()) throw new ExpressionError('La expresión está vacía.', 0);

    if (source.length > MAX_LENGTH) throw new ExpressionError(`La expresión supera el límite de ${MAX_LENGTH} caracteres.`, MAX_LENGTH);

    const tokens = tokenize(source);
    let current = 0;
    const peek = (): Token => tokens[current]!;
    const next = (): Token => tokens[current++]!;
    const expect = (type: TokenType): void => {
        if (peek().type !== type) throw new ExpressionError(`Se esperaba “${type}”.`, peek().position);
        current += 1;
    };

    function parseSum(): Node {
        let node = parseProduct();
        for (let token = peek(); token.type === '+' || token.type === '-'; token = peek()) {
            current += 1;
            node = { type: 'binary', operator: token.type, left: node, right: parseProduct(), position: token.position };
        }
        return node;
    }

    function parseProduct(): Node {
        let node = parseUnary();
        for (let token = peek(); token.type === '*' || token.type === '/'; token = peek()) {
            current += 1;
            node = { type: 'binary', operator: token.type, left: node, right: parseUnary(), position: token.position };
        }
        return node;
    }

    function parseUnary(): Node {
        if (peek().type === '+') { current += 1; return parseUnary(); }
        if (peek().type === '-') { current += 1; return { type: 'negate', argument: parseUnary() }; }
        return parsePower();
    }

    function parsePower(): Node {
        const base = parsePrimary();
        const token = peek();
        if (token.type !== '^') return base;
        current += 1;
        return { type: 'binary', operator: '^', left: base, right: parseUnary(), position: token.position };
    }

    function parsePrimary(): Node {
        const token = next();
        if (token.type === 'number') return { type: 'number', value: token.value };
        if (token.type === '(') {
            const node = parseSum();
            expect(')');
            return node;
        }
        if (token.type !== 'identifier') throw new ExpressionError('Se esperaba un número, variable o función.', token.position);

        const name = token.value;
        if (name === 't' || name === 'x' || name === 'y') return { type: 'variable', name };
        if (isKeyOf(CONSTANTS, name)) return { type: 'constant', name: name as ConstantName };
        const fn = isKeyOf(ALIASES, name) ? ALIASES[name]! : name;
        if (!isKeyOf(FUNCTIONS, fn)) throw new ExpressionError(`Símbolo desconocido: “${name}”.`, token.position);
        if (peek().type !== '(') throw new ExpressionError(`Falta “(” después de ${name}.`, token.position);
        current += 1;
        const argument = parseSum();
        expect(')');
        return { type: 'call', name: fn, argument, position: token.position };
    }

    const tree = parseSum();
    if (peek().type !== 'eof') throw new ExpressionError('Contenido inesperado al final de la expresión.', peek().position);
    return tree;
}

/** Parses and compiles `source` into `f(t, y)`. */
export function createExpression(source: string): Expression {
    return compile(parse(source), typeof source === 'string' ? source.length : 0);
}
