# Verified geospatial source register

Last reviewed: 2026-12-14

This register records the upstream product facts used to design the data pipeline. It does not claim that the datasets have been downloaded, tiled, or integrated into the application.

## Solar radiation and meteorology: PVGIS 5.3

**Selected endpoint:** `https://re.jrc.ec.europa.eu/api/v5_3/MRcalc`

**Primary radiation reference:** `PVGIS-SARAH3` (satellite-derived; 2005–2023; approximately 5 km grid).

**Comparison reference:** `PVGIS-ERA5` (reanalysis; 2005–2023; approximately 25 km grid). PVGIS 5.3 documentation describes the meteorological fields as ERA5-Land over land combined with interpolated ERA5 around coastlines (ERA5+Land). Keep the API radiation database identifier distinct from the meteorological input description.

The monthly MRcalc output fields used by the smoke test are:
- `H(h)_m`: monthly global horizontal irradiation, kWh/m²/month.
- `Kd`: diffuse-to-global horizontal irradiation ratio, dimensionless.
- `T2m`: 2 m air temperature, °C.

PVGIS 5.3 is the production API version documented by JRC. Keep the 5.3 adapter pinned and versioned; do not silently migrate to the newer PVGIS API because the API release notes record breaking schema and parameter changes in 2026.

**Interpretation limit:** SARAH-3 and ERA5 are not interchangeable observations. Their spatial resolutions and underlying methods differ. Differences between them are a sensitivity/comparison signal, not proof that one point value is the ground truth.

## Terrain: Copernicus DEM

Copernicus DEM is a **Digital Surface Model (DSM)**, not a bare-earth Digital Terrain Model (DTM). It can include buildings, infrastructure and vegetation. GLO-30 and GLO-90 provide global nominal resolutions of 30 m and 90 m respectively.

For the initial reproducible nationwide baseline, prefer GLO-90 where access and tiles are verified. GLO-30 can be used where its public release and access eligibility are confirmed; do not silently fill missing GLO-30 areas with GLO-90 while labelling the result uniformly 30 m. Record the actual product, resolution, tile identifier, release, nodata handling and source date per raster.

Copernicus Data Space states that registered general-public users can download GLO-90 and GLO-30, subject to the applicable ESA User License and Mission Specific Annex. The CCM catalogue identifies four native product variants: GLO-30-DGED (`SAR_DGE_30_A4AD`), GLO-30-DTED (`SAR_DTE_30_615C`), GLO-90-DGED (`SAR_DGE_90_A407`) and GLO-90-DTED (`SAR_DTE_90_61F6`). Do not assume these variants are interchangeable; retain the exact dataset/product type in the inventory and assess the intended elevation semantics before choosing one. Do not confuse the Sentinel Hub `COPERNICUS_30` service instance with a uniform native 30 m raster: its documentation says it is GLO-30 public data infilled with GLO-90 where 30 m tiles are not released. Any output from that service must be labelled as mixed-source/resolution rather than pure GLO-30. Full-dataset downloads are supported through S3-compatible object storage; filtered/programmatic discovery and downloads are supported through the OData catalogue and download APIs. The inventory script uses the documented OData `OData.CSC.Intersects` spatial filter against a coarse Türkiye bounding polygon, then independently checks returned GeoFootprint bounds. This is a candidate inventory, not an exact national boundary clip. A catalogue query is not itself a raster download: product IDs, access authorization, file nodes, download completion, checksums and licence/attribution must be recorded before using or redistributing any data.

Slope is derived from the DEM/DSM using a documented algorithm, horizontal/vertical units, projected CRS, neighbourhood method and edge/nodata policy. A DSM-derived slope is a surface slope and may be affected by buildings/vegetation.

## Land cover: CORINE Land Cover 2018

**Selected baseline:** CLC 2018, release V2020_20u1.

- Pan-European coverage, including Türkiye.
- 44 thematic classes.
- Vector and 100 m raster products.
- Minimum mapping unit: 25 ha for areal features; minimum mapping width: 100 m for linear features.
- Reference period: 2017–2018.
- Product metadata reports EPSG:3035 and thematic accuracy of at least 85%.

CLC is appropriate for regional land-cover screening, not parcel-scale exclusion. Its mapping unit and 100 m raster resolution cannot reliably represent small parcels, narrow roads, local shading or detailed zoning restrictions. Keep the source class code and a separately versioned project suitability mapping; never overwrite original classes.

## Provenance contract

Every derived dataset must carry:
- provider, product, product/release version and source URL;
- acquisition/reference period and retrieval timestamp;
- native and output CRS, resolution, units and resampling/aggregation method;
- tile/area identifiers, coverage and nodata statistics;
- licence/attribution text and transformation history;
- code version and checksum for reproducible outputs.

## Official references

- JRC, Using PVGIS 5: https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5_en
- JRC, PVGIS 5 user manual: https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5/pvgis-5-user-manual_en
- JRC, Monthly radiation output fields: https://joint-research-centre.ec.europa.eu/photovoltaic-geographical-information-system-pvgis/using-pvgis-5/pvgis-5-tools/monthly-radiation_en
- PVGIS API release notes: https://photovoltaic-geographic-information-system.ec.europa.eu/api/release-notes
- Copernicus Data Space, Copernicus DEM: https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM
- Copernicus Data Space DEM documentation: https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM.html
- Copernicus Data Space OData API: https://documentation.dataspace.copernicus.eu/APIs/OData.html
- Copernicus Contributing Missions DEM catalogue attributes and product types: https://documentation.v1.dataspace.copernicus.eu/Data/Others/CCM.html
- Copernicus Data Space bulk-download FAQ: https://documentation.dataspace.copernicus.eu/FAQ.html
- Copernicus Contributing Missions product types: https://documentation.dataspace.copernicus.eu/Data/Others/CCM.html
- Copernicus Land Monitoring Service, CLC 2018: https://land.copernicus.eu/en/products/corine-land-cover/clc2018
