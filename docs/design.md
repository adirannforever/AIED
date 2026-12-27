# Propuesta de diseño — Fase 2

## Identidad conservada

Se conserva la identidad académica roja, gris y blanca de la aplicación, junto con su distribución de panel de entrada, cabecera, navegación y área de resultados. La marca visual distintiva será una “línea roja de cálculo”: bordes, marcadores y estados activos usan el rojo institucional como señal de acción, sin ocupar superficies grandes.

## Tokens extraídos

- Superficie principal: `#FFFFFF`.
- Fondo neutro: `#F8F9FA` / `#F4F4F4`.
- Texto principal: `#333333`.
- Borde: `#D1D1D1`.
- Rojo de marca existente: `#FF0000`.
- Rojo accesible para texto y acciones: `#B42318`.
- Éxito: `#18794E`.
- Advertencia: `#A15C00`.
- Error: `#B42318`.
- Tema nocturno: conservar azul `#5B8FFF` sobre superficies `#151820` / `#0D0F14`.

## Escala tipográfica y espaciado

- Escala 12, 14, 16, 20, 24 y 32 px.
- Espaciado 8 pt: 4, 8, 12, 16, 24, 32, 48 px.
- Radio base: 8 px; superficies elevadas: 12 px.
- Ancho de contenido: 350 px para entrada en escritorio; en móvil ocupa 100%.

## Contraste calculado

- `#333333` sobre `#FFFFFF`: 12.63:1.
- `#555555` sobre `#FFFFFF`: 7.46:1.
- `#B42318` sobre `#FFFFFF`: 7.05:1.
- Blanco sobre `#B42318`: 7.05:1.
- `#18794E` sobre `#FFFFFF`: 5.48:1.
- Blanco sobre `#0284C7`: 3.92:1 para texto grande; se usa `#0369A1` para texto normal.

Se mantiene el rojo institucional brillante para detalles decorativos, pero controles normales usan `#B42318`, que cumple AA para texto y componentes.

## Decisión visual distintiva

Una cuadrícula vertical ligera y una regla roja conectarán entrada, resultados y gráfica, haciendo visible que el flujo va de ecuación → parámetros → aproximación. Es una adaptación técnica de la identidad actual, no una sustitución de marca.

## Estados de componentes

Cada control principal tendrá `default`, `hover`, `active`, `focus-visible` y `disabled`, más `loading` y `error` cuando corresponda.
