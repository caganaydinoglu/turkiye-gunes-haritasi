# PVGIS SARAH-3 vs ERA5 point comparison

Status: **PASS — all 6 paired locations returned valid monthly data**  
Executed: 2026-12-14 16:45 UTC  
Workflow: https://github.com/caganaydinoglu/turkiye-gunes-haritasi/actions/runs/49338822444  
Artifact: `pvgis-smoke-report` (SHA-256: `9db69ae8294ea82d6f4b01b925c628e44b38f23686ac1d4cd51a0e15a278733e`)  
API: PVGIS 5.3 `MRcalc`  
Period: 2005–2023 inclusive  
Fields: monthly `H(h)_m`, `Kd`, `T2m`  
Aggregation: sum the 12 monthly irradiation values for each year, then average the 19 annual totals. The comparison is ERA5 minus SARAH-3, with the percentage relative to SARAH-3.

## Results

| Location | SARAH-3 annual GHI (kWh/m²/y) | ERA5 annual GHI (kWh/m²/y) | ERA5 − SARAH-3 (kWh/m²/y) | Difference (%) |
|---|---:|---:|---:|---:|
| Edirne | 1565.28 | 1555.74 | -9.54 | -0.61 |
| Ankara | 1653.80 | 1758.59 | +104.79 | +6.34 |
| Antalya | 1875.46 | 1855.45 | -20.01 | -1.07 |
| Erzurum | 1586.76 | 1786.14 | +199.38 | +12.57 |
| Trabzon | 1219.90 | 1415.07 | +195.17 | +16.00 |
| Şanlıurfa | 1882.78 | 1923.48 | +40.70 | +2.16 |

All 12 dataset-location requests returned 228 monthly records each, covering 2005–2023 with 19 complete years. Both datasets passed the current response validation.

## Interpretation and limits

The point-sample differences are location-dependent: the two datasets are close at Edirne and Antalya, while ERA5 is materially higher at Ankara, Erzurum and Trabzon in this sample. This is a useful warning against silently substituting one radiation dataset for the other.

These six locations are deliberately broad geographic samples, not a statistically representative national validation. The comparison does not establish which dataset is closer to ground truth, does not quantify uncertainty against ground stations, and does not validate PV output, tilt/azimuth effects, shading, parcel suitability or economic feasibility. SARAH-3 and ERA5 also have different spatial resolutions and underlying methods.

Do not use these values as a district-level or parcel-level input layer. Before production use, expand validation with a documented station/reference comparison, spatial sampling design and uncertainty assessment.
