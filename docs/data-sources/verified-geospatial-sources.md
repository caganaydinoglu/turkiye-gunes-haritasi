# Verified geospatial data source register

Status: research decision for Sprint 2; no production dataset has been ingested yet.
Research checked: 2026-12-14.

## 1. Solar radiation and meteorology — PVGIS 5.3

**Decision:** Use the JRC PVGIS 5.3 API as the initial reference source for long-term solar-radiation inputs over Türkiye. Pin the API version explicitly; do not use the unversioned endpoint.

- Official API base: `https://re.jrc.ec.europa.eu/api/v5_3/`
- Official API documentation: https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5/api-non-interactive-service_en
- Production-version note: PVGIS 5.3 has been the production web/API version since September 2024.
- Radiation datasets: SARAH-3 (satellite) and ERA5 / ERA5-Land reanalysis; the documented period is 2005–2023.
- For Europe, Africa and Asia the API identifies `PVGIS-SARAH3`; `PVGIS-ERA5` is also available.
- Monthly radiation endpoint: `MRcalc`. Request `horirrad=1` for horizontal-plane irradiation; optionally request `avtemp=1` for monthly average daily temperature and `d2g=1` for diffuse/global ratio. Explicitly set the radiation database and years rather than relying on defaults.
- Hourly endpoint: `seriescalc`; it can return radiation-only series or include PV calculations. Use it for representative-location validation and detailed physical-model work, not as the first nationwide bulk ingestion path.
- JSON output is recommended by the API documentation for integration.
- API access is GET-only. Browser-side AJAX/CORS calls are explicitly disallowed. Ingestion must run outside the browser (local/offline script or controlled server workflow), then publish a versioned, static dataset.
- Documented limit: 30 calls/second/IP; implement a much lower configurable rate, retries for transient 429/529 responses, and a cache. Do not parallelize aggressively.

### PVGIS 6 note

The PVGIS 6 landing page currently describes version 6.0.3 as beta and says its dataset covers 2013–2024. Do not silently switch the baseline to PVGIS 6. Keep it as a future comparison target until it is declared production and a controlled comparison is completed.

## 2. Elevation and terrain — Copernicus DEM GLO-30

**Decision:** Evaluate Copernicus DEM GLO-30 as the first nationwide terrain raster candidate; keep GLO-90 as a fallback / lower-resolution comparison.

- Official product page: https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM
- GLO-30: global 30 m; GLO-90: global 90 m.
- EEA-10 is 10 m but coverage/access is restricted to eligible user categories; do not assume it is available for this project.
- Critical semantic limitation: Copernicus DEM is a DSM (surface model), not a bare-earth DTM. It includes buildings and vegetation. Derived slope must therefore be labelled DSM-derived surface slope, not definitive bare-earth terrain slope.
- Product acquisition dates are principally 2011–2015; document the exact release/tile identifiers used.
- The product page states GLO-30 and GLO-90 are available worldwide with a free license and provides required attribution wording. Preserve that wording in the app's data credits and exports whenever derived data is distributed.
- Download/access is available through Copernicus Browser, API and bulk mechanisms. The ingestion method and the applicable user terms must be recorded with the exact release.

### Terrain processing rules

- Derive slope from the raster using a documented geospatial method and a suitable projected coordinate system or geodesic-aware operation; do not apply planar derivatives directly to longitude/latitude degrees.
- Record algorithm, pixel size, resampling, nodata treatment, vertical units/datum and software version.
- For district summaries, use zonal statistics over valid raster cells (at minimum median, mean, P10/P90 and valid-cell coverage), not the district centroid.
- Treat DSM slope as a regional screening indicator only. It cannot establish parcel-level grading conditions.

## 3. Land cover — CORINE Land Cover 2018

**Decision:** Use CLC 2018 as a broad land-cover screening layer, not as a legal land-use or parcel eligibility source.

- Official product page: https://land.copernicus.eu/en/products/corine-land-cover
- 44 thematic classes; 100 m raster / vector product.
- Minimum Mapping Unit: 25 ha for areal phenomena; minimum mapping width: 100 m for linear phenomena.
- Reference period: 2017–2018; update cadence is six-yearly in the published product description.
- The 2018 product page identifies release V2020_20u1, projection EPSG:3035 and provides separate raster/vector DOIs.
- The product is appropriate for district/region-level proportions of broad classes. Its mapping unit and age mean it must not be interpreted as current parcel-level land cover.
- Do not infer legal protection, zoning, agricultural classification, forest permission or permitting outcomes from a CORINE class alone. Those require authoritative national/local legal layers and parcel-level checks.

## 4. Attribution and legal presentation

- PVGIS: show a visible attribution such as “Data and calculations based on PVGIS – © European Union, Joint Research Centre” wherever results are displayed and in exports. Do not imply European Commission endorsement.
- Copernicus DEM: retain the exact source notice required for the specific product (GLO-30 or GLO-90) when redistributing adapted data.
- CORINE: retain the product citation/DOI and verify the current dataset-specific reuse terms before redistributing source rasters.
- A source being freely accessible does not make the project's outputs a legal, investment, grid-connection or parcel-feasibility determination.

## 5. Official references

1. PVGIS 5.3 version and dataset coverage: https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5_en
2. PVGIS API parameters, output formats, rate limits and AJAX restriction: https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5/api-non-interactive-service_en
3. PVGIS usage conditions and attribution: https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/general-information/usage-conditions-data-protection_en
4. PVGIS 6 beta status: https://photovoltaic-geographic-information-system.ec.europa.eu/en/about-pvgis-6
5. Copernicus DEM product, DSM/DTM distinction, access and attribution: https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM
6. CORINE Land Cover product: https://land.copernicus.eu/en/products/corine-land-cover
7. CORINE Land Cover 2018 product details and DOI: https://land.copernicus.eu/en/products/corine-land-cover/clc2018

## 6. Not yet completed

- No production data has been downloaded or committed.
- Türkiye tile coverage and exact Copernicus DEM release/tile inventory still need a machine-check.
- CORINE reuse/redistribution terms must be checked against the selected download package metadata.
- PVGIS reference-point sample responses and a cross-dataset validation report remain Sprint 2 tasks.
