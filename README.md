# AIED

**Aplicación Interactiva de Ecuaciones Diferenciales.** Muestra cómo se resuelve dy/dt = f(t, y) con Euler, Heun y RK4, paso a paso y en el navegador.

![Captura de AIED](docs/screenshots/desktop.png)

- **Aprender:** siete ideas cortas, cada una con un problema que se puede abrir.
- **Explorar:** gráfica, pendientes de cada paso, comparación de métodos y tabla. Avisa cuando el resultado no es fiable.
- **Referencia:** fórmulas, sintaxis y glosario.
- Español e inglés, tema claro y oscuro, enlaces para compartir un problema.

## Cómo ejecutarlo

Requiere Node 22.12 o superior.

```bash
npm install
npm run dev      # servidor de desarrollo
npm run build    # genera el sitio en dist/
```

## Comprobaciones

```bash
npm run check    # tipos, lint, pruebas y build
```

## Estado

La versión 2 está en desarrollo: resuelve una sola ecuación de primer orden; los sistemas y más métodos quedan pendientes. Ver [arquitectura](docs/architecture.md) y [decisiones](docs/decisions.md).

## Licencia

[MIT](LICENSE)
