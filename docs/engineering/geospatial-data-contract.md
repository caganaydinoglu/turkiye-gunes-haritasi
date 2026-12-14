# Geospatial input data contract

Status: proposed schema for Sprint 2 ingestion. This is a contract, not a claim that datasets have been downloaded.

## Principles

1. Every numeric input carries source, dataset/version, temporal reference, spatial resolution, unit and processing history.
2. Missing or invalid values remain null with a quality flag; never replace them with seeded or name-based pseudo-variation.
3. Raw source observations and derived district/province aggregates are separate artifacts.
4. District aggregates are area-weighted raster statistics over valid cells, with coverage reported.
5. Model outputs carry a model version and exact input dataset IDs.
6. Keep v1 outputs as historical estimates, never as observations or ground truth.

## Dataset manifest

Each ingested dataset must have: `datasetId`, `provider`, `product`, `productVersion`, `release`, `sourceUrl`, `retrievedAt`, `referencePeriodStart`, `referencePeriodEnd`, `licenseName`, `licenseUrl`, `attributionText`, `spatialResolution`, `spatialResolutionUnit`, `crs`, `coverage`, `variables` (source/internal names, units, aggregation), and `processing` (script/version, algorithm, resampling, nodata handling, checksums). Record known limitations and intended use.

## Solar radiation sample schema

PVGIS MRcalc monthly records are indexed by both year and month. The source field `H(h)_m` is monthly global horizontal irradiation in kWh/m²/month, not an annual total. Preserve the source row before any annual aggregation.

```ts
type MonthlySolarSample = {
  locationId: string;
  latitude: number;
  longitude: number;
  datasetId: string;
  radiationDatabase: "PVGIS-SARAH3" | "PVGIS-ERA5";
  year: number;
  month: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  ghiKwhM2PerMonth: number | null;
  diffuseToGlobalRatio: number | null;
  meanDailyAirTemperatureC: number | null;
  quality: "valid" | "missing" | "out_of_range" | "source_error";
  sourceRequestId: string;
};
```

Map source fields only after inspecting the actual response from the pinned API. Expected documented MRcalc source fields are `H(h)_m`, `Kd`, and `T2m`; preserve the full raw response and metadata. Do not assume PVGIS 6 field names match PVGIS 5.3.

## Terrain sample schema

```ts
type TerrainCellSummary = {
  geographyId: string;
  datasetId: string;
  elevationSourceType: "DSM";
  elevationUnit: "m";
  slopeUnit: "degree";
  validCellCount: number;
  expectedCellCount: number;
  validCoverageFraction: number;
  elevationMeanM: number | null;
  elevationMedianM: number | null;
  slopeMeanDeg: number | null;
  slopeMedianDeg: number | null;
  slopeP10Deg: number | null;
  slopeP90Deg: number | null;
  processingMethod: string;
  quality: "valid" | "insufficient_coverage" | "missing";
};
```

## Land-cover summary schema

```ts
type LandCoverClassShare = {
  geographyId: string;
  datasetId: string;
  classCode: string;
  classLabel: string;
  areaKm2: number;
  shareOfValidMappedArea: number;
  validMappedAreaKm2: number;
  totalGeographyAreaKm2: number;
};
```

A class share is a descriptive mapped-area proportion, not a legal eligibility score.

## District and province aggregation

- Validate the provenance and geometry of the district boundaries already used by the application before joining new rasters.
- Reproject boundaries and rasters to a suitable equal-area CRS for area calculations.
- Intersect raster cells with each district polygon; document cell-centre versus fractional-area weighting.
- Report valid coverage so a district with sparse/no data cannot appear equivalent to a fully covered district.
- Province metrics must be aggregated from underlying valid raster area/weights, not an unweighted mean of district means.
- Keep point samples (PVGIS) distinct from raster zonal statistics. A PVGIS point at a district centroid is not a district-wide measurement.

## Versioned model output

```ts
type AnalysisProvenance = {
  modelVersion: string;
  inputDatasetIds: string[];
  generatedAt: string;
  geographyBoundaryVersion: string;
  qualityFlags: string[];
};
```

## Acceptance tests before activation

- PVGIS sample calls succeed for western, central, southern, eastern and Black Sea locations in Türkiye.
- Same pinned request produces stable normalized output within a documented tolerance.
- Coordinates, units, years, months and source metadata are validated before persistence.
- DEM coverage and release are checked for every target geometry; nodata and edge tiles are handled.
- Slope output is tested on synthetic planes with known gradients.
- District zonal statistics reconcile to valid raster-cell counts and report coverage.
- CORINE class codes are mapped from the official legend, not guessed from labels.
- No new dataset enters the active engine until sample reports and tests pass.
