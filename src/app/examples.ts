import type { MethodId } from '../core/index.ts';
import type { ExploreInput } from './explore.ts';

export interface Example {
    id: string;
    label: string;
    input: ExploreInput;
    method: MethodId;
}

const example = (id: string, label: string, equation: string, t0: string, y0: string, tEnd: string, h: string, method: MethodId = 'rk4'): Example =>
    ({ id, label, method, input: { equation, t0, y0, tEnd, h } });

export const EXAMPLES: Example[] = [
    example('sum', 'Para empezar: y′ = t + y', 't + y', '0', '1', '1', '0.2'),
    example('growth', 'Crecimiento exponencial', 'y', '0', '1', '2', '0.25'),
    example('decay', 'Decaimiento', '-y', '0', '1', '4', '0.25', 'euler'),
    example('wave', 'Respuesta a una señal', 'sin(t) - y', '0', '1', '10', '0.5'),
    example('logistic', 'Modelo de contagio (logístico)', '0.8*y*(1 - y/1000)', '0', '10', '15', '0.5'),
    example('circuit', 'Carga de un capacitor (RC)', '(5 - y)/2', '0', '0', '10', '0.5', 'heun'),
    example('fall', 'Caída con resistencia del aire', '9.81 - 0.5*y', '0', '0', '10', '0.5'),
    example('unstable', 'Cuando h es demasiado grande', '-15*y', '0', '1', '2', '0.2', 'euler'),
];
