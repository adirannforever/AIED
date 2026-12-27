# Auditoría inicial — Fase 0

## Alcance

Se revisaron los archivos del repositorio, el historial git, la carga por servidor estático y la lógica visible del proyecto. No se realizaron cambios funcionales ni de diseño.

## Resumen ejecutivo

AIED es una interfaz estática de un solo nivel compuesta por `index.html`, `style.css` y `script.js`. La navegación, los temas, el idioma parcial y los controles visuales existen, pero los métodos numéricos no están implementados: las ejecuciones generan datos simulados y una gráfica con series precargadas. No hay pruebas, paquete npm, separación núcleo/UI, licencia ni `.gitignore` previo.

## Hallazgos priorizados

### Crítico

1. **La aplicación no resuelve ecuaciones.** `ejecutarVarianteSimulada()` solo escribe la entrada en la consola, muestra un cajón y llama a `generarGraficaSimulada()`. Esta última usa dos listas fijas (`datosManual` y `datosScipy`) sin leer `x0`, `xf`, `y0`, `h`, ni la expresión introducida por el usuario.
2. **Se presentan resultados simulados como cálculo real.** La UI puede dar la impresión de que Euler, Heun, RK4 y los modelos científicos realizaron un cálculo. Esto contradice la misión de una aplicación numéricamente correcta.
3. **Entrada de usuario mezclada con HTML dinámico.** Las funciones usan `innerHTML` y interpolan la ecuación directamente en [script.js](../script.js), lo que impide el tratamiento seguro de la entrada. No existe parser ni validación matemática.

### Importante

1. **No hay núcleo numérico testeable ni pruebas.** El código usa Chart.js desde un CDN sin versión, DOM y estado global en el mismo archivo. No existe contrato común de métodos ni separación entre cálculo e interfaz.
2. **RK4 y los modelos tienen una implementación incompleta.** El módulo RK4, Satélite, Virus y Circuito se muestran como opciones, pero no tienen parámetros ni cálculo asociado. Solo Euler y Heun muestran el panel de parámetros aunque tampoco resuelven.
3. **Dependencia CDN frágil.** `index.html` carga Chart.js sin fijar una versión exacta ni fallback local. También es necesario confirmar si el CDN es aceptable o si se debe copiar una versión auditada a `vendor/`.
4. **Accesibilidad incompleta.** No hay `label` asociado a los inputs principales; faltan estados y mensajes de error bajo cada campo; hay uso de `alert()`; varios botones no tienen tipos explícitos ni estados `focus-visible`; los controles gráficos carecen de alternativas equivalentes; los diálogos/paneles no usan semántica accesible ni gestión de foco.
5. **Responsive frágil.** El layout usa anchuras fijas de `350px`/`550px`, altura de viewport fija y ocultamiento por `overflow`, por lo que el flujo de móviles y tamaños intermedios es probable que se rompa. El cajón fijo y el menú flotante pueden salir fuera de la pantalla.
6. **i18n incompleta y fragmentada.** Solo hay traducciones ES/EN/PT parciales dentro de `script.js`, mientras hay mucho texto visible hardcodeado en HTML y CSS/JS. El idioma no cubre consola, gráfica, créditos, resultados ni mensajes de error.

### Menor

1. **Identidad visual basada en valores mágicos y estilos inline.** Hay numerosas reglas CSS duplicadas, colores repetidos y estilos HTML en línea; no existen tokens ni escalas documentadas.
2. **Documentación mínima.** El README contiene solo el nombre y una descripción breve. No hay demo, cómo ejecutar, arquitectura, métodos, pruebas ni roadmap real.
3. **Sin configuración de calidad.** No hay `package.json`, scripts, lint, CI, prueba de servidor ni flujo de desarrollo reproducible.
4. **Historial poco usado.** Solo existen dos commits iniciales con el mismo día; ambos guardan archivos funcionales iniciales, sin trazabilidad por fases.

## Mapa visual actual

- **Colores principales:** `#FF0000`, `#D1D1D1`, `#F8F9FA`, `#FFFFFF`, `#333333`, `#E9ECEF`, `#9FA8DA`, `#F4F4F4`, `#6C757D`.
- **Temas adicionales:** compañero `#0d0f14`, `#151820`, `#1c2030`, `#2a3048`, `#5b8fff`, `#8cb4ff`; océano `#0284c7`, `#0ea5e9`, `#e0f2fe`, `#f0f9ff`, `#bae6fd`.
- **Tipografía:** `Segoe UI` como base y `monospace` para entrada/consola; sin escala tipográfica ni tokens.
- **Espaciado:** predominan medidas arbitrarias (`15px`, `20px`, `25px`, `350px`, `550px`) sin una escala 8 pt.
- **Layout:** cabecera roja, barra superior 50/50, panel izquierdo fijo y panel derecho flexible; cajón de gráfica desde la derecha y panel de ajustes desde abajo.
- **Estados visuales existentes:** hover básicos y temas; faltan estados de foco, disabled, carga y errores consistentes.

## Riesgos y deuda técnica

- Los resultados visibles pueden engañar a estudiantes por estar hardcodeados.
- La falta de parser impide validar expresiones y puede bloquear de forma insegura futuras integraciones.
- La lógica global y los listeners duplicados dificultan pruebas y mantenimiento.
- El servidor CDN puede fallar sin conexión.
- El alto acoplamiento DOM hace que incluso controles simples sean difíciles de aislar y verificar.

## Estado de licencia y atribución

- No existe archivo `LICENSE` ni declaración de licencia en el README.
- Los créditos visibles conservan nombres de profesor y equipo dentro de la app.
- El README no incluye la sección “Créditos” solicitada ni atribución clara del proyecto/repositorio.
- El historial git sí permite atribuir los commits iniciales a `adirannforever`/`AdiWizard`, con los autores visibles en el reporte; no se puede convertir eso automáticamente en una licencia.

## Historial y archivos

- Commit inicial: `ee37edc` — autor `AdiWizard` — 20/04/2026.
- Segundo commit: `64a73c8` — autor `adirannforever` — 20/04/2026.
- Rama remota configurada: `origin https://github.com/adirannforever/AIED.git`.
- Archivos rastreados: `README.md`, `index.html`, `script.js`, `style.css`.
- Archivo extra no rastreado presente durante la auditoría: `AIED-prompt-agente.md`.
- No hay archivo `AGENTS.md` en el repositorio durante la auditoría.

## Verificación ejecutada

### Servidor estático

Se inició `python -m http.server 4173 --bind 127.0.0.1` y se verificó una respuesta HTTP 200 para `/`. La página contiene correctamente `style.css`, `script.js` y el CDN de Chart.js. No se pudo hacer una interacción visual automatizada porque no estaba disponible una herramienta de navegador en esta sesión.

### Flujo principiante observado

1. La pantalla inicia en Euler con una consola y campos vacíos.
2. El campo permite insertar texto con teclados, pero no ofrece solución a partir de esa expresión.
3. Resolver abre variantes; las variantes usan series simuladas y un cajón gráfico fijo.
4. El cambio de módulo cambia memoria visual, pero Euler/Heun son las únicas opciones con parámetros visibles.
5. Los temas y el selector de idioma pueden cambiar parte de la presentación, aunque el idioma es incompleto.
6. Entrar sin ecuación dispara un `alert()`; entrar texto no produce validación ni cálculo.

### Métodos y resultados numéricos

Para `y' = y`, `y(0)=1`, `h=0.1`, hasta `t=1`, el cálculo independiente produjo:

| Método | Aproximación | Solución exacta | Error absoluto |
|---|---:|---:|---:|
| Euler | 2.5937424601 | 2.718281828459045 | 0.124539368359045 |
| Heun | 2.714080846608224 | 2.718281828459045 | 0.004200981850821073 |
| RK4 | 2.718279744135166 | 2.718281828459045 | 0.0000020843238792700447 |

Estos valores son resultados teóricos independientes. La app no los genera ni los muestra; por tanto, no se pudo comparar una salida real con la aplicación.

## Propuesta de orden de trabajo

1. Resolver la licencia y conservar/expandir la atribución.
2. Crear la documentación permanente `AGENTS.md` desde la Parte 1 del prompt maestro.
3. Fase 1: extraer parser y métodos numéricos, escribir pruebas y conectar la UI con el núcleo.
4. Fase 2: introducir tokens CSS, formularios accesibles, estados completos y estructura responsive.
5. Fase 3: implementar modo Aprender, visualizaciones reales y ejemplos.
6. Fases 4–5: profundidad, calidad, documentación, CI y publicación.

## Próxima decisión bloqueante

No se debe avanzar a una implementación costosa sin decidir la licencia del proyecto. A falta de licencia se recomienda preguntar al propietario antes de redistribuir, publicar o aceptar contribuciones externas.