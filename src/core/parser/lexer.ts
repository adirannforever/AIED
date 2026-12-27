import { ExpressionError } from './errors.ts';

export type Token =
    | { type: 'number'; value: number; position: number }
    | { type: 'identifier'; value: string; position: number }
    | { type: '+' | '-' | '*' | '/' | '^' | '(' | ')' | ','; position: number }
    | { type: 'eof'; position: number };

export type TokenType = Token['type'];

/** Positions refer to the text the user typed. The list always ends with `eof`. */
export function tokenize(source: string): Token[] {
    const tokens: Token[] = [];
    let index = 0;

    while (index < source.length) {
        const character = source.charAt(index);
        const position = index;
        if (/\s/.test(character)) {
            index += 1;
        } else if (/\d/.test(character) || (character === '.' && /\d/.test(source.charAt(index + 1)))) {
            while (/[\d.]/.test(source.charAt(index))) index += 1;
            const raw = source.slice(position, index);
            if (raw.indexOf('.') !== raw.lastIndexOf('.')) throw new ExpressionError('Número decimal inválido.', position);
            const value = Number(raw);
            if (!Number.isFinite(value)) throw new ExpressionError('Número fuera de rango.', position);
            tokens.push({ type: 'number', value, position });
        } else if (/[a-zA-Z_]/.test(character)) {
            while (/[a-zA-Z_0-9]/.test(source.charAt(index))) index += 1;
            tokens.push({ type: 'identifier', value: source.slice(position, index).toLowerCase(), position });
        } else if (character === 'π') {
            index += 1;
            tokens.push({ type: 'identifier', value: 'pi', position });
        } else if ('+-*/^(),'.includes(character)) {
            index += 1;
            tokens.push({ type: character as '+', position });
        } else {
            throw new ExpressionError(`Caracter no permitido: “${character}”.`, position);
        }
    }
    tokens.push({ type: 'eof', position: source.length });
    return tokens;
}
