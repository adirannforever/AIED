export function absoluteError(result, exactSolution) {
    if (!result || !Array.isArray(result.t) || !Array.isArray(result.y)) throw new TypeError('Resultado numérico inválido.');
    return result.t.map((t, index) => Math.abs(result.y[index] - exactSolution(t)));
}

export function globalError(result, exactSolution) {
    const errors = absoluteError(result, exactSolution);
    return errors.length ? Math.max(...errors) : 0;
}

export function observedOrder(errorH, errorHalfH) {
    if (!(errorH > 0) || !(errorHalfH > 0)) return 0;
    return Math.log(errorH / errorHalfH) / Math.log(2);
}
