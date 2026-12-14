# Verified geospatial data source register

Status: research decision for Sprint 2; no production dataset has been ingested.
Research checked: 2026-12-14.

## 1. Solar radiation — JRC PVGIS

### Baseline decision

Use the explicitly versioned PVGIS 5.3 MRcalc endpoint as the first reproducible solar-climate reference. PVGIS 5.3 is documented by JRC as the production web/API version. Do not use the unversioned API endpoint.

- API base: `https://re.jrc.ec.europa.eu/api/v5_3/`
- Endpoint: `MRcalc`
- Candidate radiation database for Türkiye: `PVGIS-SARAH3`; `PVGIS-ERA5` is a separate reanalysis comparison.
- PVGIS 5.3 coverage: SARAH-3 satellite radiation and ERA5/ERA5-Land meteorology through 2023.
- Explicit request parameters for the first smoke test: `lat`, `lon`, `startyear=2005`, `endyear=2023`, `raddatabase=PVGIS-SARAH3`, `horirrad=1`, `d2g=1`, `avtemp=1`, `outputformat=json`.
- Monthly response variables documented by JRC: `H(h)_m` (global horizontal irradiation, kWh/m²/month), `Kd` (diffuse/global ratio), and `T2m` (air temperature, °C). Preserve source year and month; do not collapse the time series prematurely.
- The MRcalc API may return records by year and month across the selected multi-year period. Validate at least one record for each calendar month and retain all source rows.
- JSON is recommended by JRC for integration.
- API accepts GET only. Browser-side AJAX/CORS access is not allowed. Run ingestion in a local/offline script or controlled server workflow, then publish versioned static outputs.
- Documented limit is 30 calls/second/IP. This project should use sequential requests, a conservative delay, caching, and bounded retries for transient 429/529/5xx responses.

### PVGIS 6

PVGIS 6 has received API releases during 2026, including changes to response keys, request behavior, coverage and schemas. Release notes report coverage through 2025. However, JRC still identifies PVGIS 5.3 as the production web/API version. Keep PVGIS 6 as a separate future adapter and comparison target; do not silently mix PVGIS 5.3 and PVGIS 6 values or schemas.

## 2. Elevation and terrain — Copernicus DEM

**Decision:** Treat GLO-90 as the broadly accessible baseline candidate. Evaluate GLO-30 Public only after confirming the user's access eligibility and actual public tile coverage for Türkiye.

- Product page: https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM
- GLO-30: nominal 30 m; GLO-90: nominal 90 m.
- Copernicus DEM is a DSM, not a bare-earth DTM: it represents buildings, infrastructure and vegetation as well as the ground surface.
- Sentinel Hub's current documentation states that its COPERNICUS_30 instance requires CCM registration and fills unavailable public GLO-30 tiles with GLO-90; COPERNICUS_90 is the default globally available instance. Do not infer that every Turkish location has native 30 m coverage from the instance name alone.
- Source acquisition dates are principally 2011–2015. Record exact product release, tile IDs and acquisition metadata where supplied.
- Height values are in metres. Sentinel Hub documentation notes the default Copernicus DEM heights are orthometric; if another delivery path is used, verify its vertical datum and units independently.
- The product page provides access via Copernicus Browser and APIs; bulk access is available through S3-compatible object storage and OData with temporary credentials. Record the exact distribution path and license terms used.

### Terrain processing rules

- Derive slope using a documented geospatial method and a suitable projected CRS or geodesic-aware operation; never calculate planar derivatives directly from longitude/latitude degrees.
- Record algorithm, pixel size, resampling, nodata treatment, CRS, vertical units/datum, release and software version.
- For district summaries, use zonal statistics over valid raster cells (at minimum median, mean, P10/P90 and valid-cell coverage), not a single district-centroid value.
- Label slope as DSM-derived surface slope. It is a regional screening indicator, not definitive bare-earth or parcel-level terrain slope.

## 3. Land cover — CORINE Land Cover 2018

**Decision:** Use CLC 2018 only as a broad land-cover screening layer, not as legal land-use or parcel eligibility evidence.

- Product page: https://land.copernicus.eu/en/products/corine-land-cover
- 44 thematic classes; 100 m raster and vector products.
- Minimum mapping unit: 25 ha for areal phenomena; minimum mapping width: 100 m for linear phenomena.
- Reference period: 2017–2018; published update cadence is six-yearly.
- CLC 2018 product metadata identifies release V2020_20u1 and projection EPSG:3035, with separate raster/vector DOIs.
- Appropriate for district/region-level proportions of broad classes. Its mapping unit and age mean it is not current parcel-level land cover.
- Do not infer legal protection, zoning, agricultural classification, forest permission or permitting outcomes from a CORINE class alone. Those require authoritative national/local legal layers and parcel-level checks.

## 4. Attribution and legal presentation

- PVGIS: show an attribution such as “Data and calculations based on PVGIS – © European Union, Joint Research Centre” wherever results are displayed and in exports. Do not imply European Commission endorsement.
- Copernicus DEM: retain the exact source notice required for the specific product and distribution route (GLO-30 Public or GLO-90).
- CORINE: retain the product citation/DOI and verify the selected package's reuse terms before redistributing source data.
- Public accessibility does not make outputs a legal, investment, grid-connection or parcel-feasibility determination.

## 5. Official references

1. PVGIS 5.3 production version and dataset coverage: https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5_en
2. PVGIS API methods, parameters, limits and AJAX restriction: https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5/api-non-interactive-service_en
3. PVGIS monthly output fields and units: https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5/pvgis-5-tools/monthly-radiation_en
4. PVGIS 6 API release notes (2026): https://photovoltaic-geographic-information-system.ec.europa.eu/api/release-notes
5. PVGIS updates and bug fixes: https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/general-information/updates-bug-fixes_en
6. Copernicus DEM product, DSM/DTM distinction, releases and access: https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM
7. Sentinel Hub Copernicus DEM access, GLO-30 registration, GLO-90 default and vertical units: https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM.html
8. CORINE Land Cover product: https://land.copernicus.eu/en/products/corine-land-cover
9. CORINE Land Cover 2018 metadata and DOI: https://land.copernicus.eu/en/products/corine-land-cover/clc2018

## 6. Remaining validation

- Run the PVGIS sample smoke test from a network-enabled environment and retain raw responses with request metadata.
- Compare SARAH-3 and ERA5 results at the same representative coordinates and period.
- Confirm Copernicus DEM tile inventory and access eligibility for the exact download mechanism selected.
- Confirm CLC package-specific reuse terms from its download metadata.
- No production data has been downloaded or activated yet.
