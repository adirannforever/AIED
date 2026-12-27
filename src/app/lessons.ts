import { METHODS, type MethodId } from '../core/index.ts';

export interface Lesson {
    title: string;
    body: string[];
    formula?: string;
    showConvergence?: boolean;
    example: string;
    method: MethodId;
}

export const LESSONS: Lesson[] = [
    {
        title: 'Qué es una ecuación diferencial',
        body: [
            'Una ecuación diferencial no te da la función y: te dice cómo cambia. La expresión dy/dt = f(t, y) indica la pendiente que debe tener la curva en cada punto.',
            'Con un valor inicial y(t₀) = y₀ queda elegida una sola curva, siempre que f se comporte bien cerca de ese punto.',
        ],
        formula: 'dy/dt = f(t, y),   y(t₀) = y₀',
        example: 'growth',
        method: 'rk4',
    },
    {
        title: 'Resolver a pasos',
        body: [
            'Muchas ecuaciones no tienen una solución que se pueda escribir con fórmulas. Un método numérico avanza en saltos de tamaño h: desde un punto conocido calcula el siguiente.',
            'El resultado es una aproximación. Por eso importa saber cuánto se equivoca.',
        ],
        formula: 't₁ = t₀ + h',
        example: 'wave',
        method: 'rk4',
    },
    {
        title: 'Euler: seguir la pendiente',
        body: [
            'El método más simple mide la pendiente al inicio del paso y camina en línea recta con ella.',
            'Si la curva se dobla durante el paso, la recta se queda atrás. En el ejemplo se ve cómo el error se acumula.',
        ],
        formula: 'yₙ₊₁ = yₙ + h · f(tₙ, yₙ)',
        example: 'sum',
        method: 'euler',
    },
    {
        title: 'Heun: mirar también el final',
        body: [
            'Primero da un paso de Euler para estimar dónde terminará. Mide ahí otra pendiente y avanza con el promedio de las dos.',
            'Cuesta dos evaluaciones de f por paso en lugar de una.',
        ],
        formula: 'yₙ₊₁ = yₙ + h/2 · (k₁ + k₂)',
        example: 'sum',
        method: 'heun',
    },
    {
        title: 'Runge-Kutta de orden 4',
        body: [
            'RK4 mide cuatro pendientes: una al inicio, dos a la mitad y una al final. Las del centro pesan el doble.',
            'Cuesta cuatro evaluaciones por paso, pero suele necesitar muchos menos pasos para la misma precisión.',
        ],
        formula: 'yₙ₊₁ = yₙ + h/6 · (k₁ + 2k₂ + 2k₃ + k₄)',
        example: 'sum',
        method: 'rk4',
    },
    {
        title: 'El orden de un método',
        body: [
            'El orden dice qué tan rápido baja el error al reducir h. Si divides h entre 2, el error de Euler se divide cerca de 2, el de Heun cerca de 4 y el de RK4 cerca de 16.',
            'La regla se cumple cada vez mejor a medida que h se hace pequeño.',
        ],
        showConvergence: true,
        example: 'growth',
        method: 'euler',
    },
    {
        title: 'Cuando h es demasiado grande',
        body: [
            'En algunas ecuaciones un paso grande no solo es impreciso: la solución numérica crece o rebota aunque la verdadera se apague. Eso se llama inestabilidad.',
            'En y′ = −15y con Euler hace falta h menor que 2/15, cerca de 0.133. El ejemplo usa h = 0.2. Cámbialo por 0.05 y compara.',
        ],
        example: 'unstable',
        method: 'euler',
    },
];

/** Errors at t = 1 for y′ = y with a halving step, to show each method's order. */
export function convergence(): ({ h: number } & Record<MethodId, number>)[] {
    return [0.2, 0.1, 0.05, 0.025].map((h) => {
        const error = (id: MethodId) =>
            Math.abs(METHODS[id].solve((_t, [y]) => [y!], { t0: 0, y0: [1], tEnd: 1, h }).y.at(-1)![0]! - Math.E);
        return { h, euler: error('euler'), heun: error('heun'), rk4: error('rk4') };
    });
}
