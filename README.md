# AIED

**Aplicación Interactiva de Ecuaciones Diferenciales.** Resuelve ecuaciones de la forma dy/dt = f(t, y) con Euler, Heun y RK4, y muestra la tabla de iteraciones y la gráfica.

![Captura de AIED](docs/screenshots/desktop.png)

## Cómo ejecutarlo

No se puede abrir `index.html` con doble clic; hay que servir la carpeta:

```bash
npx serve .
# o
python -m http.server 4173
```

La gráfica usa Chart.js desde un CDN, así que requiere internet.

## Pruebas

```bash
npm test       # núcleo numérico y parser
npm run lint   # revisión de sintaxis
```

## Estado

La versión 2 está en desarrollo. Ver [arquitectura](docs/architecture.md) y [decisiones](docs/decisions.md).

## Licencia

[MIT](LICENSE)
