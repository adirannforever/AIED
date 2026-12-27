const SUPERSCRIPTS: Record<string, string> = {
    '-': '⁻', '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹',
};

function scientific(value: number, digits: number): string {
    const [mantissa, exponent] = value.toExponential(digits).split('e') as [string, string];
    const power = [...exponent].map((character) => SUPERSCRIPTS[character] ?? '').join('');
    return `${mantissa} × 10${power}`;
}

/** Six decimals, switching to scientific notation when they would not say much. */
export function formatValue(value: number): string {
    const size = Math.abs(value);
    if (size !== 0 && (size >= 1e7 || size < 1e-4)) return scientific(value, 6);
    return value.toFixed(6);
}

export function formatError(value: number): string {
    if (value === 0) return '0';
    if (value >= 0.001 && value < 1e4) return value.toFixed(4);
    return scientific(value, 1);
}

/** Times without trailing zeros or binary noise: 0.6000000000000001 is 0.6. */
export const formatTime = (value: number): string => String(Number(value.toPrecision(8)));

/**
 * An estimate smaller than double precision can resolve is only rounding
 * noise, so it is reported as a bound instead of a figure.
 */
export function formatEstimate(value: number, result: number, below = 'menor que'): string {
    const floor = 1e-12 * Math.max(1, Math.abs(result));
    return value < floor ? `${below} ${formatError(floor)}` : formatError(value);
}
