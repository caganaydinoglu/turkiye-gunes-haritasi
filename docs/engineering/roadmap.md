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

- [x] Select PVGIS 5.3 MRcalc / SARAH-3 as the initial solar-climate reference; document PVGIS 6 as a separate future adapter.
- [ ] Confirm Copernicus DEM tile availability/access for Türkiye; GLO-90 is the broad-access baseline candidate and GLO-30 requires access/coverage verification.
- [x] Define provenance-aware solar/terrain/land-cover input contracts and district aggregation rules.
- [x] Add a six-location PVGIS 5.3 smoke-test script and fixture-based response validation; live API execution remains pending.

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
