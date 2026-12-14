# Solar Atlas engineering roadmap

## Architecture decision

The project follows a hybrid approach: preserve the existing map, navigation, ranking, and comparison experience while replacing the simplified calculation model behind it in controlled, testable stages.

The v1 engine is retained at `src/data/legacy/solarEngine.v1.ts`. The current application continues to use the existing engine until a new model has passed validation and a deliberate migration is made.

## Sprint 1 — Baseline and reproducibility

- [x] Create a dedicated feature branch.
- [x] Preserve the current calculation engine as a versioned legacy snapshot.
- [x] Document v1 assumptions and known limitations.
- [ ] Add deterministic regression fixtures for representative locations.
- [ ] Add a model-version field to analysis outputs and comparison exports.

## Sprint 2 — Verified physical data

- [ ] Select a documented solar-radiation dataset and record its temporal coverage, spatial resolution, variables, and licence.
- [ ] Select a documented elevation model and derive slope from raster data.
- [ ] Define a reproducible district sampling/aggregation method; do not use an unweighted centroid-only proxy where area-level data is available.
- [ ] Add data provenance metadata and dataset versioning.

## Sprint 3 — Physical PV model

- [ ] Separate horizontal irradiation (GHI) from plane-of-array irradiation (POA).
- [ ] Model module temperature, orientation, system losses, and performance ratio explicitly.
- [ ] Validate annual specific yield against an independent reference dataset.

## Sprint 4 — Land and economic screening

- [ ] Integrate documented land-cover constraints without treating broad biome labels as legal determinations.
- [ ] Replace fixed payback coefficients with editable CAPEX, OPEX, tariff, degradation, discount-rate, and financing assumptions.
- [ ] Report NPV, IRR, and payback with uncertainty and scenario assumptions.

## Acceptance principles

- No fabricated or undocumented input values in the production model.
- Every external dataset has source, licence, version/date, resolution, and units recorded.
- Keep the old engine available for side-by-side comparisons.
- Do not present screening scores as legal, investment, or parcel-level feasibility decisions.
