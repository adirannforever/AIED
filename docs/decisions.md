# Registro de decisiones

## 001 · Versión 2 sin backend, en TypeScript y Svelte 5 (2026-12-27)

**Contexto.** Todos los cálculos caben en el navegador y el proyecto es para portafolio.

**Decisión.**

- Sin backend ni base de datos. Los problemas se comparten por el hash de la URL.
- TypeScript estricto, Vite y Svelte 5.
- Arquitectura por capas con flujo en un sentido; sin MVC.
- Gráficas en SVG propio; Chart.js se retira al migrar (plan B solo para la trayectoria).
- El proyecto se llama AIED.
- Licencia MIT.
- Se conservan los tres temas. Idiomas: español e inglés; se retira el portugués.
- Publicación en GitHub Pages.

**Consecuencias.** Hace falta un paso de compilación. El parser actual se reescribe con un AST y los métodos pasan a trabajar con vectores; las pruebas de convergencia existentes deben seguir pasando.

## 002 · Núcleo vectorial con un solo Runge-Kutta (2026-12-27)

**Contexto.** Los modelos (SIR, circuito, órbita) son sistemas, y explicar un paso requiere saber dónde se evaluó f.

**Decisión.** El estado es siempre un vector. Euler, Heun y RK4 son tablas de Butcher sobre un mismo código, y cada paso guarda sus etapas (t, estado y pendiente), no solo las pendientes.

**Consecuencias.** Un método explícito nuevo (punto medio, por ejemplo) es una tabla. Los adaptativos (RK45), multipaso e implícitos necesitarán su propia implementación del mismo contrato.
