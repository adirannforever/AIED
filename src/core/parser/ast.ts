export const FUNCTIONS = {
    sin: Math.sin,
    cos: Math.cos,
    tan: Math.tan,
    exp: Math.exp,
    ln: Math.log,
    log: Math.log10,
    log10: Math.log10,
    sqrt: Math.sqrt,
    abs: Math.abs,
} as const;

export const CONSTANTS = { pi: Math.PI, e: Math.E } as const;

export type FunctionName = keyof typeof FUNCTIONS;
export type ConstantName = keyof typeof CONSTANTS;
/** `t` and `x` are two names for the independent variable. */
export type VariableName = 't' | 'x' | 'y';
export type Operator = '+' | '-' | '*' | '/' | '^';

export type Node =
    | { type: 'number'; value: number }
    | { type: 'variable'; name: VariableName }
    | { type: 'constant'; name: ConstantName }
    | { type: 'negate'; argument: Node }
    | { type: 'binary'; operator: Operator; left: Node; right: Node; position: number }
    | { type: 'call'; name: FunctionName; argument: Node; position: number };
