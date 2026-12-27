export class ExpressionError extends Error {
    constructor(message, position = 0) {
        super(message);
        this.name = 'ExpressionError';
        this.position = position;
    }
}

function tokenize(expression) {
    const tokens = [];
    let index = 0;

    while (index < expression.length) {
        const character = expression[index];
        if (/\s/.test(character)) {
            index += 1;
            continue;
        }
        if (/\d/.test(character) || (character === '.' && /\d/.test(expression[index + 1]))) {
            const start = index;
            let dots = 0;
            while (index < expression.length && (/[\d]/.test(expression[index]) || expression[index] === '.')) {
                if (expression[index] === '.') dots += 1;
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
            while (index < expression.length && /[a-zA-Z_0-9]/.test(expression[index])) index += 1;
            const raw = expression.slice(start, index);
            tokens.push({ type: 'identifier', value: raw.toLowerCase(), position: start });
            continue;
        }
        if ('+-*/^(),'.includes(character)) {
            tokens.push({ type: character === '^' ? 'power' : character, value: character, position: index });
            index += 1;
            continue;
        }
        throw new ExpressionError(`Caracter no permitido: “${character}”.`, index);
    }
    tokens.push({ type: 'eof', position: expression.length });
    return tokens;
}

export function createExpression(expression) {
    if (typeof expression !== 'string') throw new ExpressionError('La expresión debe ser texto.', 0);
    const source = expression.trim().replaceAll('π', 'pi').replaceAll('sen', 'sin').replaceAll('tg', 'tan');
    if (!source) throw new ExpressionError('La expresión está vacía.', 0);

    const tokens = tokenize(source);
    let current = 0;
    const peek = () => tokens[current];
    const consume = (type) => {
        const token = peek();
        if (token.type !== type) throw new ExpressionError(`Se esperaba “${type}”.`, token.position);
        current += 1;
        return token;
    };

    function parseExpression() { return parseAdditive(); }
    function parseAdditive() {
        let node = parseMultiplicative();
        while (peek().type === '+' || peek().type === '-') {
            const operator = peek().value;
            current += 1;
            const right = parseMultiplicative();
            const left = node;
            node = (x, y, context = {}) => operator === '+' ? left(x, y, context) + right(x, y, context) : left(x, y, context) - right(x, y, context);
        }
        return node;
    }
    function parseMultiplicative() {
        let node = parseUnary();
        while (peek().type === '*' || peek().type === '/') {
            const operator = peek().value;
            current += 1;
            const right = parseUnary();
            const left = node;
            node = (x, y, context = {}) => {
                const divisor = right(x, y, context);
                if (operator === '/' && divisor === 0) throw new ExpressionError('División entre cero.', tokens[current - 1].position);
                return operator === '*' ? left(x, y, context) * divisor : left(x, y, context) / divisor;
            };
        }
        return node;
    }
    function parseUnary() {
        if (peek().type === '+') { current += 1; return parseUnary(); }
        if (peek().type === '-') {
            const token = peek(); current += 1;
            const node = parseUnary();
            return (x, y, context = {}) => -node(x, y, context);
        }
        return parsePower();
    }
    function parsePower() {
        let node = parsePrimary();
        if (peek().type === 'power') {
            current += 1;
            const right = parseUnary();
            const left = node;
            node = (x, y, context = {}) => Math.pow(left(x, y, context), right(x, y, context));
        }
        return node;
    }
    function parsePrimary() {
        const token = peek();
        if (token.type === 'number') { current += 1; return () => token.value; }
        if (token.type === 'identifier') {
            current += 1;
            if (token.value === 't') return (_t) => _t;
            if (token.value === 'x') return (x) => x;
            if (token.value === 'y') return (_t, y) => y;
            if (token.value === 'pi') return () => Math.PI;
            if (token.value === 'e') return () => Math.E;
            const functions = { sin: Math.sin, cos: Math.cos, tan: Math.tan, exp: Math.exp, ln: Math.log, log: Math.log10, log10: Math.log10, sqrt: Math.sqrt, abs: Math.abs };
            if (functions[token.value]) {
                if (peek().type === '(') {
                    current += 1;
                    const argument = parseExpression(); consume(')');
                    const fn = functions[token.value];
                    return (x, y, context = {}) => {
                        const value = argument(x, y, context);
                        if (!Number.isFinite(value)) throw new ExpressionError('La función recibió un valor no finito.', token.position);
                        return fn(value);
                    };
                }
                throw new ExpressionError(`Falta “(” después de ${token.value}.`, token.position);
            }
            throw new ExpressionError(`Símbolo desconocido: “${token.value}”.`, token.position);
        }
        if (token.type === '(') {
            current += 1;
            const node = parseExpression();
            consume(')');
            return node;
        }
        throw new ExpressionError('Se esperaba un número, variable o función.', token.position);
    }

    function consumeIf(type) { return peek().type === type ? consume(type) : null; }

    const evaluator = parseExpression();
    if (peek().type !== 'eof') throw new ExpressionError('Contenido inesperado al final de la expresión.', peek().position);

    return (t, y = 0, context = {}) => {
        const value = evaluator(t, y, context);
        if (!Number.isFinite(value)) throw new ExpressionError('La expresión produjo un valor no finito (NaN o infinito).', tokens[tokens.length - 1].position);
        return value;
    };
}

export function parseExpression(expression) {
    return createExpression(expression);
}
