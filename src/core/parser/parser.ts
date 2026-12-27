type TokenType = 'number' | 'identifier' | 'power' | '+' | '-' | '*' | '/' | '(' | ')' | ',' | 'eof';

interface Token {
    type: TokenType;
    value?: string | number;
    position: number;
}

/** Internal node: receives (t or x, y). */
type Node = (x: number, y: number) => number;

export type Expression = (t: number, y?: number) => number;

export class ExpressionError extends Error {
    position: number;

    constructor(message: string, position = 0) {
        super(message);
        this.name = 'ExpressionError';
        this.position = position;
    }
}

function tokenize(expression: string): Token[] {
    const tokens: Token[] = [];
    let index = 0;

    while (index < expression.length) {
        const character = expression.charAt(index);
        if (/\s/.test(character)) {
            index += 1;
            continue;
        }
        if (/\d/.test(character) || (character === '.' && /\d/.test(expression.charAt(index + 1)))) {
            const start = index;
            let dots = 0;
            while (index < expression.length && (/[\d]/.test(expression.charAt(index)) || expression.charAt(index) === '.')) {
                if (expression.charAt(index) === '.') dots += 1;
                index += 1;
            }
            const raw = expression.slice(start, index);
            if (dots > 1) throw new ExpressionError('Número decimal inválido.', start);
            const value = Number(raw);
            if (!Number.isFinite(value)) throw new ExpressionError('Número fuera de rango.', start);
            tokens.push({ type: 'number', value, position: start });
            continue;
        }
        if (/[a-zA-Z_]/.test(character)) {
            const start = index;
            index += 1;
            while (index < expression.length && /[a-zA-Z_0-9]/.test(expression.charAt(index))) index += 1;
            const raw = expression.slice(start, index);
            tokens.push({ type: 'identifier', value: raw.toLowerCase(), position: start });
            continue;
        }
        if ('+-*/^(),'.includes(character)) {
            tokens.push({ type: character === '^' ? 'power' : (character as TokenType), value: character, position: index });
            index += 1;
            continue;
        }
        throw new ExpressionError(`Caracter no permitido: “${character}”.`, index);
    }
    tokens.push({ type: 'eof', position: expression.length });
    return tokens;
}

export function createExpression(expression: string): Expression {
    if (typeof expression !== 'string') throw new ExpressionError('La expresión debe ser texto.', 0);
    const source = expression.trim().replaceAll('π', 'pi').replaceAll('sen', 'sin').replaceAll('tg', 'tan');
    if (!source) throw new ExpressionError('La expresión está vacía.', 0);

    const tokens = tokenize(source);
    let current = 0;
    // The token list always ends with eof, so the index never runs past it.
    const peek = (): Token => tokens[current]!;
    const consume = (type: TokenType): Token => {
        const token = peek();
        if (token.type !== type) throw new ExpressionError(`Se esperaba “${type}”.`, token.position);
        current += 1;
        return token;
    };

    function parseSum(): Node { return parseAdditive(); }
    function parseAdditive(): Node {
        let node = parseMultiplicative();
        while (peek().type === '+' || peek().type === '-') {
            const operator = peek().value;
            current += 1;
            const right = parseMultiplicative();
            const left = node;
            node = (x, y) => operator === '+' ? left(x, y) + right(x, y) : left(x, y) - right(x, y);
        }
        return node;
    }
    function parseMultiplicative(): Node {
        let node = parseUnary();
        while (peek().type === '*' || peek().type === '/') {
            const operator = peek().value;
            current += 1;
            const right = parseUnary();
            const left = node;
            node = (x, y) => {
                const divisor = right(x, y);
                if (operator === '/' && divisor === 0) throw new ExpressionError('División entre cero.', tokens[current - 1]!.position);
                return operator === '*' ? left(x, y) * divisor : left(x, y) / divisor;
            };
        }
        return node;
    }
    function parseUnary(): Node {
        if (peek().type === '+') { current += 1; return parseUnary(); }
        if (peek().type === '-') {
            current += 1;
            const node = parseUnary();
            return (x, y) => -node(x, y);
        }
        return parsePower();
    }
    function parsePower(): Node {
        let node = parsePrimary();
        if (peek().type === 'power') {
            current += 1;
            const right = parseUnary();
            const left = node;
            node = (x, y) => Math.pow(left(x, y), right(x, y));
        }
        return node;
    }
    function parsePrimary(): Node {
        const token = peek();
        if (token.type === 'number') { current += 1; const constant = Number(token.value); return () => constant; }
        if (token.type === 'identifier') {
            current += 1;
            const name = String(token.value);
            if (name === 't') return (t) => t;
            if (name === 'x') return (x) => x;
            if (name === 'y') return (_t, y) => y;
            if (name === 'pi') return () => Math.PI;
            if (name === 'e') return () => Math.E;
            const functions: Record<string, (value: number) => number> = { sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, ln: Math.log, log: Math.log10, log10: Math.log10, sqrt: Math.sqrt, abs: Math.abs };
            const fn = Object.hasOwn(functions, name) ? functions[name] : undefined;
            if (fn) {
                if (peek().type === '(') {
                    current += 1;
                    const argument = parseSum(); consume(')');
                    return (x, y) => {
                        const value = argument(x, y);
                        if (!Number.isFinite(value)) throw new ExpressionError('La función recibió un valor no finito.', token.position);
                        return fn(value);
                    };
                }
                throw new ExpressionError(`Falta “(” después de ${name}.`, token.position);
            }
            throw new ExpressionError(`Símbolo desconocido: “${name}”.`, token.position);
        }
        if (token.type === '(') {
            current += 1;
            const node = parseSum();
            consume(')');
            return node;
        }
        throw new ExpressionError('Se esperaba un número, variable o función.', token.position);
    }


    const evaluator = parseSum();
    if (peek().type !== 'eof') throw new ExpressionError('Contenido inesperado al final de la expresión.', peek().position);

    return (t, y = 0) => {
        const value = evaluator(t, y);
        if (!Number.isFinite(value)) throw new ExpressionError('La expresión produjo un valor no finito (NaN o infinito).', tokens[tokens.length - 1]!.position);
        return value;
    };
}

export function parseExpression(expression: string): Expression {
    return createExpression(expression);
}
