/** Static content of the reference page. */
export const METHOD_CARDS = [
    { name: 'Euler', order: 1, evaluations: 1, formula: ['k₁ = f(tₙ, yₙ)', 'yₙ₊₁ = yₙ + h · k₁'] },
    { name: 'Heun', order: 2, evaluations: 2, formula: ['k₁ = f(tₙ, yₙ)', 'k₂ = f(tₙ + h, yₙ + h·k₁)', 'yₙ₊₁ = yₙ + h/2 · (k₁ + k₂)'] },
    {
        name: 'RK4',
        order: 4,
        evaluations: 4,
        formula: ['k₁ = f(tₙ, yₙ)', 'k₂ = f(tₙ + h/2, yₙ + h/2·k₁)', 'k₃ = f(tₙ + h/2, yₙ + h/2·k₂)', 'k₄ = f(tₙ + h, yₙ + h·k₃)', 'yₙ₊₁ = yₙ + h/6 · (k₁ + 2k₂ + 2k₃ + k₄)'],
    },
];

export const SYNTAX: [string, string][] = [
    ['t, x', 'Variable independiente (las dos significan lo mismo)'],
    ['y', 'Función que buscas'],
    ['+  −  *  /  ^', 'Suma, resta, producto, división y potencia'],
    ['pi, π, e', 'Constantes'],
    ['sin, sen, cos, tan, tg', 'Trigonométricas, en radianes'],
    ['exp, ln, log, log10', 'Exponencial, logaritmo natural y de base 10'],
    ['sqrt, abs', 'Raíz cuadrada y valor absoluto'],
];

export const GLOSSARY: [string, string][] = [
    ['Paso (h)', 'Cuánto avanza t en cada cálculo.'],
    ['Pendiente (k)', 'Valor de f en un punto: la inclinación de la curva ahí.'],
    ['Error global', 'Diferencia entre el resultado y el valor verdadero al final del recorrido.'],
    ['Error estimado', 'Cuando no se conoce la solución, se repite con h/2 y se comparan ambos resultados (extrapolación de Richardson). Es una estimación, no una garantía.'],
    ['Orden', 'Potencia de h con la que baja el error.'],
    ['Inestabilidad', 'El error crece paso a paso porque h es demasiado grande para la ecuación.'],
];
