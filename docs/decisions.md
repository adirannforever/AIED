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
