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

## 003 · La interfaz Svelte convive con la anterior hasta igualarla (2026-12-27)

**Contexto.** Reemplazar `index.html` de golpe dejaría la aplicación sin tabla ni gráfica durante varias entregas.

**Decisión.** La interfaz nueva se construye en `app.html`. Cuando alcance a la anterior pasará a ser `index.html` y se eliminarán `script.js` y Chart.js.

**Consecuencias.** Durante la migración hay dos interfaces sobre el mismo núcleo; la anterior no recibe funciones nuevas.

## 004 · Error estimado cuando no hay solución exacta (2026-12-27)

**Contexto.** El error frente a la solución exacta solo existe para unas pocas ecuaciones registradas.

**Decisión.** Para las demás se resuelve otra vez con h/2 y se aplica la estimación de Richardson. La interfaz lo llama "error estimado".

**Consecuencias.** Cuesta dos pasadas más de cálculo y deja de ser fiable si h es demasiado grande para el problema.

## 005 · Paleta neutra con un solo acento (2026-12-27)

**Contexto.** La paleta original usaba el rojo como marca, como color de acción y como color de error a la vez. El autor aprobó dejarlo.

**Decisión.** La interfaz nueva usa grises neutros y un azul (#1D4ED8) para acciones y la solución calculada. El rojo queda solo para errores. Sus tokens viven en `src/ui/tokens.css`; la interfaz anterior no se toca. El modo oscuro queda para la fase de ajustes.

## 006 · La interfaz Svelte reemplaza a la anterior (2026-12-27)

**Decisión.** La interfaz nueva es `index.html`; se eliminan `script.js`, sus estilos y Chart.js (siguen en el historial de git).

**Diferencias con la anterior.** No se trae el modelo de satélite (es de segundo orden y la app resuelve una ecuación), el portugués ni el control de tamaño de letra (el zoom del navegador lo cubre). El tema Océano se sustituye por automático, claro y oscuro. Virus y circuito pasan a ser ejemplos.

## 007 · El español es el idioma fuente (2026-12-27)

**Decisión.** Cada texto en español es su propia clave; `src/app/i18n.ts` guarda el inglés. Los mensajes del núcleo se traducen por patrón para no cambiar el núcleo. Una prueba falla si falta una traducción.
