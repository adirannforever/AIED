# Changelog

## Unreleased

### Added

- New Svelte interface (`app.html`), in progress: problem form, method selector and result with exact or estimated error.
- Solution plot with reference curve, step table, comparison of the three methods and a step-by-step view with each slope.
- Neutral palette with a single blue accent; red is now reserved for errors.
- Learn and Reference sections, examples, math keypad, shareable links and light/dark themes.
- Warning when a result is not reliable.
- English alongside Spanish.
- The Svelte interface replaces the old one; Chart.js is gone.
- GitHub Pages workflow (not run yet).
- Safe expression parser without `eval` or `new Function`.
- Pure numerical implementations of Euler, Heun and RK4 with step details.
- Node.js tests for exact solutions, convergence, parser errors and edge cases.
- Real numerical execution in the existing UI for Euler, Heun and RK4.

### Changed

- The existing result panel now displays computed trajectories instead of simulated fixed series.
- Invalid parameters and expression errors are reported in the console without JavaScript alerts.
- The project is now named AIED.
- RESOLVER runs the selected method directly.

### Fixed

- Method tabs and math keypad work again after the move to ES modules.
- Problem inputs are kept when switching methods; old results are cleared.

### Removed

- Simulated "manual / Scipy / compare" solver variants.
- Keypad keys for symbols the parser does not support.

### Development

- Vite, Vitest, ESLint and strict TypeScript; the numerical core is now TypeScript.
- The parser rejects object prototype names such as `constructor`.
- The `maxSteps` option is now respected by every method.
- The parser builds a syntax tree; `toLatex` can render it with substituted values.
- `Sen` is accepted like `SIN`, and parser errors point at the text as typed.
- Expressions are limited to 500 characters.
- Methods work on vectors, so they also solve systems; Euler, Heun and RK4 share one implementation.
- A solution that overflows now reports an error instead of returning `Infinity`.
