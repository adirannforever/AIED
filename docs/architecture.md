# Arquitectura de AIED

Este documento describe el diseño **aprobado para la versión 2**. Todavía no existen el Web Worker, KaTeX, d3-shape ni las pruebas de humo con Playwright.

## Capas

```mermaid
flowchart TD
    UI["UI · Svelte 5<br/>modos, componentes, gráficas SVG"]
    APP["App · TypeScript sin markup<br/>estado, URL, exportación, preferencias"]
    W["Web Worker<br/>solver.worker.ts"]
    CORE["Core · TypeScript puro<br/>parser, métodos, análisis, problemas"]
    UI -- "acciones" --> APP
    APP -. "estado derivado" .-> UI
    APP -- "problem" --> W
    W -. "SolveResult" .-> APP
    W -- "solve()" --> CORE
```

Las flechas continuas son dependencias y llamadas; las punteadas son datos de regreso. `core` no conoce a las otras capas. La regla se hará cumplir con `no-restricted-imports` en ESLint.

## Por qué no MVC

No hay servidor, rutas ni peticiones, y el resultado no se edita: es una función del problema (ecuación, parámetros y método). Un estado único en `app` y vistas derivadas cubren el caso sin controladores que sincronicen modelos.

## Estructura prevista

```
src/
  core/        parser (lexer, AST), methods, analysis, problems
  app/         estado, cliente del worker, hash de URL, exportación
  workers/     solver.worker.ts
  ui/          shell, modes (learn, explore, reference), components, charts
  i18n/        es, en
tests/         unitarias (Vitest) y humo (Playwright)
```

## Contrato de un método

El estado siempre es un vector (un escalar es un vector de longitud 1), para que los sistemas de EDOs usen los mismos métodos.

```ts
type Vec = number[];
type Derivative = (t: number, y: Vec) => Vec;

interface Stage { t: number; y: Vec; slope: Vec; }   // una evaluación de f
interface Step { index: number; t: number; tNext: number; h: number;
                 y: Vec; yNext: Vec; stages: Stage[]; slope: Vec; }

interface Method {
  id: 'euler' | 'heun' | 'rk4';
  name: string;
  order: number;
  solve(f: Derivative, p: { t0: number; y0: Vec; tEnd: number; h: number }): SolveResult;
}
```

Los métodos explícitos comparten una implementación de Runge-Kutta y se definen con su tabla de Butcher.

## Navegación

Tres modos: **Aprender**, **Explorar** y **Referencia**. Euler, Heun y RK4 son un selector de método; Satélite, Virus y Circuito pasan a Ejemplos › Modelos.

## Ruta de trabajo

| Fase | Entrega |
| --- | --- |
| 3 · Estabilizar | Navegación y teclado reparados, sin variantes simuladas |
| 4 · Base TypeScript | Vite, TS estricto, Vitest, ESLint; núcleo migrado y parser con AST |
| 5 · Esqueleto Svelte | Modos, estado único, URL, Worker, Explorar con tabla y gráfica |
| 6 · Aprender | Paso a paso, fórmulas, lecciones y glosario |
| 7 · Explorar completo | Comparar métodos, campo de direcciones, error vs h, modelos |
| 8 · Referencia | Más métodos, rigidez, plano de fase y exportación |
| 9 · Publicación | Español e inglés, accesibilidad, README y despliegue |
