# Solar Engine v1 baseline archive

Status: archived reference implementation; not the active calculation engine.

This file is a source-preserving snapshot of the pre-v2 calculation engine as it existed when the v2 foundation branch was created. Imports were adjusted only to reflect its archive location. It is retained to support reproducibility and side-by-side comparison while the new model is developed.

## Known v1 assumptions

- 66 manually defined geographic/weather anchor points are used for inverse-distance interpolation.
- The interpolation applies regional weighting and deterministic ID/name-based micro-variation.
- Some districts receive hand-authored overrides for GHI, slope, biome, and elevation.
- PV specific yield is approximated as GHI × 0.855 × a binary elevation/latitude temperature multiplier.
- Ground-mounted and rooftop suitability scores are heuristic weighted scores, not calibrated feasibility probabilities.
- Payback periods are fixed-coefficient estimates based mainly on PVOUT and a terrain multiplier.
- Province-level summaries are arithmetic means of district metrics.

## Comparison policy

Do not silently overwrite this baseline. Any replacement model should expose a version identifier and produce comparable outputs for the same geographic units. Differences should be reported by metric (GHI, PVOUT, slope, score, payback) and explained by the data source or model change. v1 outputs are historical model outputs, not ground truth.
