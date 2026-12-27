# Changelog

## Unreleased

### Added

- Safe expression parser without `eval` or `new Function`.
- Pure numerical implementations of Euler, Heun and RK4 with step details.
- Node.js tests for exact solutions, convergence, parser errors and edge cases.
- Real numerical execution in the existing UI for Euler, Heun and RK4.

### Changed

- The existing result panel now displays computed trajectories instead of simulated fixed series.
- Invalid parameters and expression errors are reported in the console without JavaScript alerts.
