#!/usr/bin/env bun
/**
 * Read-only Copernicus Data Space catalogue inventory for Copernicus DEM GLO tiles.
 * This discovers product metadata only; it does not download DEM rasters.
 * Run with: bun run copernicus:dem-inventory
 */

const CATALOGUE_URL = "https://catalogue.dataspace.copernicus.eu/odata/v1/Products";
const DATASETS = [
  { dataset: "COP-DEM_GLO-30-DGED", productType: "SAR_DGE_30_A4AD" },
  { dataset: "COP-DEM_GLO-30-DTED", productType: "SAR_DTE_30_615C" },
  { dataset: "COP-DEM_GLO-90-DGED", productType: "SAR_DGE_90_A407" },
  { dataset: "COP-DEM_GLO-90-DTED", productType: "SAR_DTE_90_61F6" },
];
const TURKEY_BBOX = { west: 25.0, south: 35.0, east: 45.0, north: 43.0 };
const PAGE_SIZE = 100;

function flattenCoordinates(value, output = []) {
  if (!Array.isArray(value)) return output;
  if (value.length >= 2 && Number.isFinite(value[0]) && Number.isFinite(value[1])) {
    output.push([value[0], value[1]]);
    return output;
  }
  for (const child of value) flattenCoordinates(child, output);
  return output;
}

export function footprintBounds(geoFootprint) {
  const geometry = typeof geoFootprint === "string" ? JSON.parse(geoFootprint) : geoFootprint;
  const coordinates = flattenCoordinates(geometry?.coordinates);
  if (!coordinates.length) return null;
  const longitudes = coordinates.map(([longitude]) => longitude);
  const latitudes = coordinates.map(([, latitude]) => latitude);
  return {
    west: Math.min(...longitudes),
    south: Math.min(...latitudes),
    east: Math.max(...longitudes),
    north: Math.max(...latitudes),
  };
}

export function intersectsBbox(bounds, bbox = TURKEY_BBOX) {
  if (!bounds) return false;
  return bounds.east >= bbox.west && bounds.west <= bbox.east
    && bounds.north >= bbox.south && bounds.south <= bbox.north;
}

export function buildCatalogueUrl(dataset, skip = 0) {
  const url = new URL(CATALOGUE_URL);
  const turkeyPolygon = "POLYGON((25 35,45 35,45 43,25 43,25 35))";
  const product = typeof dataset === "string"
    ? DATASETS.find((item) => item.dataset === dataset)
    : dataset;
  if (!product) throw new Error("Unsupported Copernicus DEM dataset");
  url.searchParams.set("$filter",
    "Collection/Name eq 'CCM' and OData.CSC.Intersects(area=geography'SRID=4326;" + turkeyPolygon + "') and Attributes/OData.CSC.StringAttribute/any(att:att/Name eq 'productType' and att/OData.CSC.StringAttribute/Value eq '" + product.productType + "')");
  url.searchParams.set("$select", "Id,Name,S3Path,Checksum,GeoFootprint,ContentLength,Online,PublicationDate");
  url.searchParams.set("$top", String(PAGE_SIZE));
  if (skip > 0) url.searchParams.set("$skip", String(skip));
  return url;
}

export async function fetchDatasetProducts(dataset, fetchImpl = fetch) {
  const products = [];
  let nextUrl = buildCatalogueUrl(dataset);
  let pageCount = 0;
  while (nextUrl) {
    const response = await fetchImpl(nextUrl, { signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error("Catalogue HTTP " + response.status + " for " + dataset);
    const payload = await response.json();
    if (!Array.isArray(payload?.value)) throw new Error("Catalogue response does not contain a value array for " + dataset);
    products.push(...payload.value);
    pageCount += 1;
    if (payload["@odata.nextLink"]) nextUrl = new URL(payload["@odata.nextLink"]);
    else if (payload.value.length === PAGE_SIZE) {
      const current = new URL(nextUrl);
      const skip = Number(current.searchParams.get("$skip") ?? "0") + PAGE_SIZE;
      current.searchParams.set("$skip", String(skip));
      nextUrl = current;
    } else nextUrl = null;
    if (pageCount > 100) throw new Error("Catalogue pagination safety limit exceeded for " + dataset);
  }
  const uniqueProducts = [...new Map(products.filter((item) => item?.Id).map((item) => [item.Id, item])).values()];
  return { products: uniqueProducts, pageCount };
}

export function summarizeProducts(dataset, products) {
  const rows = products.map((product) => {
    const bounds = footprintBounds(product.GeoFootprint);
    return {
      id: product.Id ?? null,
      name: product.Name ?? null,
      s3Path: product.S3Path ?? null,
      checksum: product.Checksum ?? null,
      contentLength: product.ContentLength ?? null,
      online: product.Online ?? null,
      publicationDate: product.PublicationDate ?? null,
      footprintBounds: bounds,
      intersectsTurkeyBbox: intersectsBbox(bounds),
    };
  });
  const matching = rows.filter((row) => row.intersectsTurkeyBbox);
  const tileFootprints = [...new Map(matching
    .filter((row) => row.footprintBounds)
    .map((row) => [JSON.stringify(row.footprintBounds), row.footprintBounds])).values()]
    .sort((a, b) => a.west - b.west || a.south - b.south);
  return {
    dataset,
    catalogueProductCount: rows.length,
    turkeyBboxProductRecordCount: matching.length,
    uniqueTurkeyBboxFootprintCount: tileFootprints.length,
    duplicateFootprintRecordCount: matching.length - tileFootprints.length,
    missingFootprintCount: rows.filter((row) => !row.footprintBounds).length,
    tileFootprints,
    candidates: matching,
  };
}

async function main() {
  const datasets = [];
  for (const dataset of DATASETS) {
    const { products, pageCount } = await fetchDatasetProducts(dataset);
    datasets.push({ ...summarizeProducts(dataset.dataset, products), productType: dataset.productType, pageCount });
  }
  const report = {
    catalogue: CATALOGUE_URL,
    queriedAt: new Date().toISOString(),
    queryScope: "CCM collection; productType exact match plus coarse Turkey bounding polygon; product metadata only",
    turkeyBbox: TURKEY_BBOX,
    downloadsPerformed: false,
    datasets,
  };
  process.stdout.write(JSON.stringify(report, null, 2) + "\n");
  if (datasets.every((dataset) => dataset.catalogueProductCount === 0)) process.exitCode = 1;
}

if (import.meta.main) await main();
