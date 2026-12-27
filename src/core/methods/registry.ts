import { explicitRungeKutta } from './runge-kutta.ts';
import type { Method, MethodId } from './types.ts';

export const euler = explicitRungeKutta({
    id: 'euler', name: 'Euler', order: 1,
    c: [0], a: [[]], b: [1], divisor: 1,
});

export const heun = explicitRungeKutta({
    id: 'heun', name: 'Heun', order: 2,
    c: [0, 1], a: [[], [1]], b: [1, 1], divisor: 2,
});

export const rk4 = explicitRungeKutta({
    id: 'rk4', name: 'RK4', order: 4,
    c: [0, 0.5, 0.5, 1], a: [[], [0.5], [0, 0.5], [0, 0, 1]], b: [1, 2, 2, 1], divisor: 6,
});

export const METHODS: Record<MethodId, Method> = { euler, heun, rk4 };
