import type { Node } from './ast.ts';

/** Numbers to show in place of the variables, for step by step explanations. */
export interface Substitution {
    t?: number;
    y?: number;
}

// Binding strength of the rendered output; a child weaker than its context gets parentheses.
const SUM = 1;
const PRODUCT = 2;
const SIGN = 3;
const POWER = 4;
const ATOM = 5;

interface Rendered {
    tex: string;
    level: number;
}

function formatNumber(value: number): Rendered {
    const [mantissa = '', exponent] = String(Number(value.toPrecision(6))).split('e');
    const tex = exponent === undefined ? mantissa : `${mantissa} \\times 10^{${Number(exponent)}}`;
    const level = value < 0 ? SUM : exponent === undefined ? ATOM : PRODUCT;
    return { tex, level };
}

const parenthesize = (tex: string) => `\\left(${tex}\\right)`;
const wrap = (child: Rendered, minimum: number) => (child.level < minimum ? parenthesize(child.tex) : child.tex);

function render(node: Node, values: Substitution): Rendered {
    switch (node.type) {
        case 'number':
            return formatNumber(node.value);
        case 'constant':
            return { tex: node.name === 'pi' ? '\\pi' : 'e', level: ATOM };
        case 'variable': {
            const value = node.name === 'y' ? values.y : values.t;
            return value === undefined ? { tex: node.name, level: ATOM } : formatNumber(value);
        }
        case 'negate':
            return { tex: `-${wrap(render(node.argument, values), SIGN)}`, level: SUM };
        case 'call': {
            const argument = render(node.argument, values).tex;
            if (node.name === 'sqrt') return { tex: `\\sqrt{${argument}}`, level: ATOM };
            if (node.name === 'abs') return { tex: `\\left|${argument}\\right|`, level: ATOM };
            const name = node.name === 'log' || node.name === 'log10' ? '\\log_{10}' : `\\${node.name}`;
            // Below ATOM so that a power of the whole call is not read as a power of its argument.
            return { tex: `${name}${parenthesize(argument)}`, level: POWER };
        }
        case 'binary': {
            const left = render(node.left, values);
            const right = render(node.right, values);
            switch (node.operator) {
                case '+': return { tex: `${left.tex} + ${wrap(right, right.tex.startsWith('-') ? ATOM + 1 : SUM)}`, level: SUM };
                case '-': return { tex: `${left.tex} - ${wrap(right, right.tex.startsWith('-') ? ATOM + 1 : PRODUCT)}`, level: SUM };
                case '*': {
                    // A leading sign is fine on the left (-a · b) but not on the right.
                    const first = node.left.type === 'negate' ? left.tex : wrap(left, PRODUCT);
                    return { tex: `${first} \\cdot ${wrap(right, PRODUCT)}`, level: PRODUCT };
                }
                case '/': return { tex: `\\frac{${left.tex}}{${right.tex}}`, level: POWER };
                case '^': {
                    // Fractions and powers need parentheses as a base even though they bind tightly.
                    const base = left.level < ATOM ? parenthesize(left.tex) : left.tex;
                    return { tex: `{${base}}^{${right.tex}}`, level: POWER };
                }
            }
        }
    }
}

export function toLatex(node: Node, values: Substitution = {}): string {
    return render(node, values).tex;
}
