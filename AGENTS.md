# Instrucciones permanentes — AIED

AIED: Aplicación Interactiva de Ecuaciones Diferenciales.

## Misión

Una aplicación educativa, correcta y verificable para ver cómo se resuelven ecuaciones diferenciales ordinarias en el navegador. Debe servir a principiantes y ser una referencia útil para niveles intermedios y avanzados.

## Stack aprobado

TypeScript estricto, Vite, Svelte 5, gráficas en SVG propio (d3-scale y d3-shape), KaTeX, Web Worker, Vitest, Playwright, ESLint, Prettier y GitHub Pages. Sin backend ni base de datos. El núcleo ya es TypeScript; la interfaz (`script.js`) sigue en JavaScript hasta migrar a Svelte, según `docs/architecture.md`.

## Reglas de operación

- Una fase corresponde a una rama y commits convencionales pequeños en inglés (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`), sin mezclar refactor con funcionalidad nueva.
- No declarar que algo funciona sin ejecutarlo y mostrar resultados reales. Un cambio de interfaz se prueba en un navegador, no solo con pruebas del núcleo.
- Prohibidos `eval`, `new Function`, `innerHTML` y `{@html}` con entrada del usuario.
- Toda operación matemática se valida con soluciones analíticas conocidas y pruebas de orden observado.
- No usar datos simulados ni controles que aparenten una función que no existe.
- La interfaz y la documentación van en español (la interfaz también tendrá inglés); código, nombres y commits en inglés.
- Persistencia solo en `localStorage` o URL, protegida con `try/catch`.
- Paleta estándar: base neutra, un solo acento azul (#1D4ED8) para acciones y la solución, rojo solo para errores; colores únicamente como tokens (`src/ui/tokens.css`). Segoe UI y composición de dos paneles. La interfaz anterior conserva sus colores hasta retirarse.
- No añadir dependencias ni funciones fuera de la ruta sin aprobación.
- Las decisiones se registran en `docs/decisions.md`; las costosas de revertir requieren aprobación.
- No hacer push sin que se pida.

## Arquitectura

Capas con flujo en un solo sentido: `ui` → `app` → `core`. `core` no importa nada de `app` ni de `ui`, y no toca el DOM. No se usa MVC. Detalle en `docs/architecture.md`.

## Calidad

- Antes de cerrar una fase: `typecheck`, `lint` y `test` en verde (`npm run check` los ejecuta junto con el build).
- Límites de pasos, errores accionables y resultados sin `NaN`.

## Reporte al final de cada fase

Resumen, evidencia real, pendientes, riesgos y siguiente fase propuesta. No avanzar sin luz verde.
