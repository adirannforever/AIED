# Instrucciones permanentes — Interactive ODE Studio

## Misión

Mantener una aplicación educativa, correcta y verificable para resolver ecuaciones diferenciales ordinarias en el navegador.

## Reglas de operación

- Una fase corresponde a una rama y commits convencionales pequeños (`feat:`, `fix:`, `refactor:`, `test:`, `docs:`, `chore:`), sin mezclar refactor con funcionalidad nueva.
- No declarar que algo funciona sin ejecutarlo y mostrar resultados reales.
- El núcleo numérico debe separarse estrictamente del DOM y ejecutarse con Node.
- Prohibidos `eval`, `new Function` e `innerHTML` con entrada del usuario. Usar tokenizer/parser propio o una dependencia mínima auditada y `textContent`/nodos seguros.
- Toda operación matemática debe validarse con soluciones analíticas conocidas y pruebas de orden observado.
- La interfaz principal y la documentación deben permanecer en español; código, nombres de variables y commits en inglés.
- Persistencia solo mediante `localStorage` o URL, siempre protegida con `try/catch`.
- No añadir bundlers ni funciones fuera del roadmap sin aprobación.
- Las decisiones reversibles se documentan en `docs/decisions.md`; las decisiones caras requieren aprobación.

## Arquitectura objetivo

- `src/core/parser/`: lexer, parser y evaluación segura.
- `src/core/methods/`: Euler, Heun, RK4 y métodos posteriores con el mismo contrato.
- `src/core/error.js`: errores globales y orden observado.
- `src/core/presets.js`: datos de problemas.
- `src/ui/`: modos, componentes y gráficas.
- `tests/`: pruebas espejo del núcleo.
- `docs/`: documentación y decisiones técnicas.

Contrato básico de un método:

`solve(f, { t0, y0, tEnd, h }, options) -> { t, y, steps, meta }`

Cada elemento de `steps` debe conservar los valores intermedios necesarios para explicar el paso sin recalcularlo en la UI.

## Calidad

- `npm test` debe ejecutar pruebas con `node:test` sin dependencias.
- `npm run lint` debe pasar sin advertencias.
- Mantener límites de pasos, errores accionables y resultados sin `NaN`.
- No usar datos simulados para presentar una solución numérica real.

## Reporte al final de cada fase

Entregar, en orden: resumen, evidencia real, decisiones/pendientes, riesgos/deuda y siguiente fase propuesta. No avanzar sin luz verde explícita.
