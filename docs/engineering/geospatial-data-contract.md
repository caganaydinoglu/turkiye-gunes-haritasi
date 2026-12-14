# Geospatial input data contract

Status: proposed schema for Sprint 2 ingestion. This is a contract, not a claim that the datasets have already been downloaded.

## Principles

1. Every numeric input must have a source, dataset/version, temporal reference, spatial resolution, unit and processing history.
2. Missing or invalid values remain null with a quality flag; never replace them with seeded or name-based pseudo-variation.
3. Raw source observations and derived district/province aggregates are separate artifacts.
4. District aggregates are area-weighted raster statistics over valid cells, with coverage reported.
5. Model outputs carry a model version and the exact input dataset IDs used.
6. Keep v1 outputs as historical estimates. Never label them as observations or ground truth.

## Dataset manifest

Each ingested dataset must have a manifest with:

- `datasetId`: stable internal identifier.
- `provider`, `product`, `productVersion`, `release`.
- `sourceUrl`, `retrievedAt`, `referencePeriodStart`, `referencePeriodEnd`.
- `licenseName`, `licenseUrl`, `attributionText`.
- `spatialResolution`, `spatialResolutionUnit`, `crs`, `coverage`.
- `variables`: source variable name, internal name, unit, aggregation method.
- `processing`: script/version, algorithm, resampling, nodata handling, checksums.
- `limitations`: known caveats and intended use.

## Solar radiation sample schema

A location sample from PVGIS monthly radiation must preserve the source response metadata and normalize the values into an internal record:

```ts
type MonthlySolarSample = {
  locationId: string;
  latitude: number;
  longitude: number;
  datasetId: string;
  radiationDatabase: "PVGIS-SARAH3" | "PVGIS-ERA5";
  period: { startYear: number; endYear: number };
  month: 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12;
  ghiKwhM2: number | null;
  diffuseToGlobalRatio: number | null;
  meanDailyAirTemperatureC: number | null;
  quality: "valid" | "missing" | "out_of_range" | "source_error";
  sourceRequestId: string;
};
```

Unit conversion must be explicit. The PVGIS monthly radiation response must be inspected before mapping its field names and units; do not assume a field name or scale from an example belonging to another API version.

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

The class share is a descriptive mapped-area proportion, not a legal eligibility score.

## District and province aggregation

- Use the authoritative district boundary dataset already used by the application only after its provenance and geometry validity are checked.
- Reproject boundaries and rasters to a suitable equal-area CRS for area calculations.
- Intersect raster cells with each district polygon; document whether cell-centre or fractional-area weighting is used.
- Report valid coverage so a district with sparse/no data cannot look equivalent to a fully covered district.
- Province-level metrics must be aggregated from underlying valid raster area/weights, not from an unweighted mean of district means.
- Keep point samples (PVGIS) distinct from raster zonal statistics. A PVGIS point at a district centroid is not a district-wide measurement.

## Versioned model output

Every analysis result should eventually include:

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

- PVGIS sample calls succeed for at least one western, central, southern, eastern and Black Sea location in Türkiye.
- Same request + pinned API/database/period produces stable normalized output within a documented tolerance.
- Coordinates, units, period and source metadata are validated before persistence.
- DEM tile coverage is checked for all target geometries; nodata and edge tiles are handled.
- Slope output is tested on synthetic planes with known gradients.
- District zonal statistics reconcile to valid raster-cell counts and report coverage.
- CORINE class codes are mapped from the official legend, not guessed from labels.
- No new dataset is used in the active engine until the sample report and tests pass.
