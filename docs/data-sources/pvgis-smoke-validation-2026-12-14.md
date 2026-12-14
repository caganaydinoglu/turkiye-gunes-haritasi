# PVGIS live smoke-test record

Status: **PASS**  
Workflow run: https://github.com/caganaydinoglu/turkiye-gunes-haritasi/actions/runs/49336162376  
Run ID: `49336162376`  
Executed: 2026-12-14 16:33 UTC  
API: PVGIS 5.3 `MRcalc`  
Radiation database: `PVGIS-SARAH3`  
Requested period: 2005–2023  
Output: JSON

## Representative locations

The live smoke-test workflow completed successfully for all six configured locations:

- Edirne
- Ankara
- Antalya
- Erzurum
- Trabzon
- Şanlıurfa

The script rejects non-2xx responses after bounded retries, non-JSON responses, missing monthly arrays, missing calendar months, out-of-period years, invalid month values, missing/non-numeric `H(h)_m`, `Kd`, or `T2m` fields, and materially mismatched response coordinates when returned.

## What this establishes

- The pinned PVGIS 5.3 endpoint was reachable from GitHub Actions at the time of the run.
- All six representative requests returned responses accepted by the current schema validator.
- The live smoke-test workflow and artifact upload completed successfully.
- The ordinary validation workflow also passed on the same commit: `bun install --frozen-lockfile`, `bun run test`, `bun run lint`, and `bun run build`.

## What this does not establish

- It is not a nationwide PVGIS download or district-level dataset.
- It does not establish the statistical representativeness of these six points.
- It does not compare SARAH-3 against ERA5.
- It does not validate the physical PV model or prove parcel-level feasibility.
- It does not replace the need to inspect and archive raw API responses before producing a versioned national dataset.

The machine-readable run summary is retained as the `pvgis-smoke-report` GitHub Actions artifact (14-day retention from the run).
