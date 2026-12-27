# AIED

**Aplicación Interactiva de Ecuaciones Diferenciales.** Resuelve ecuaciones de la forma dy/dt = f(t, y) con Euler, Heun y RK4, y muestra la tabla de iteraciones y la gráfica.

![Captura de AIED](docs/screenshots/desktop.png)

## Cómo ejecutarlo

Requiere Node 22.12 o superior.

```bash
npm install
npm run dev      # servidor de desarrollo
npm run build    # genera el sitio en dist/
```

La gráfica usa Chart.js desde un CDN, así que requiere internet.

La interfaz nueva, todavía en construcción, está en `/app.html` del mismo servidor.

## Comprobaciones

```bash
npm run check    # tipos, lint, pruebas y build
```

## Estado

La versión 2 está en desarrollo. Ver [arquitectura](docs/architecture.md) y [decisiones](docs/decisions.md).

## Licencia

[MIT](LICENSE)
