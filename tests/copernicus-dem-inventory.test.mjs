import { describe, expect, test } from "bun:test";
import { buildCatalogueUrl, footprintBounds, intersectsBbox, summarizeProducts } from "../scripts/copernicus-dem-inventory.mjs";

describe("Copernicus DEM catalogue inventory", () => {
  test("builds a collection-scoped exact dataset query", () => {
    const url = buildCatalogueUrl("COP-DEM_GLO-90-DTED");
    expect(url.hostname).toBe("catalogue.dataspace.copernicus.eu");
    expect(url.searchParams.get("$filter")).toContain("Collection/Name eq 'CCM'");
    expect(url.searchParams.get("$filter")).toContain("SAR_DTE_90_61F6");
    expect(url.searchParams.get("$filter")).toContain("Name eq 'productType'");
    expect(url.searchParams.get("$filter")).toContain("OData.CSC.Intersects");
    expect(url.searchParams.get("$filter")).toContain("POLYGON((25 35,45 35,45 43,25 43,25 35))");
    expect(() => buildCatalogueUrl("NOT-A-DEM-DATASET")).toThrow("Unsupported Copernicus DEM dataset");
    expect(url.searchParams.get("$select")).toContain("GeoFootprint");
  });

  test("extracts bounds from a GeoJSON polygon", () => {
    const bounds = footprintBounds({
      type: "Polygon",
      coordinates: [[[30, 36], [32, 36], [32, 38], [30, 38], [30, 36]]],
    });
    expect(bounds).toEqual({ west: 30, south: 36, east: 32, north: 38 });
  });

  test("accepts GeoFootprint JSON strings and multipolygons", () => {
    const bounds = footprintBounds(JSON.stringify({
      type: "MultiPolygon",
      coordinates: [[[[27, 39], [29, 39], [29, 41], [27, 41], [27, 39]]]],
    }));
    expect(bounds.west).toBe(27);
    expect(bounds.north).toBe(41);
  });

  test("detects candidate bbox overlap and excludes remote products", () => {
    expect(intersectsBbox({ west: 30, south: 36, east: 32, north: 38 })).toBe(true);
    expect(intersectsBbox({ west: 10, south: 10, east: 12, north: 12 })).toBe(false);
    expect(intersectsBbox(null)).toBe(false);
  });

  test("separates catalogue records from unique spatial footprints", () => {
    const footprint = { type: "Polygon", coordinates: [[[32, 39], [33, 39], [33, 40], [32, 40], [32, 39]]] };
    const result = summarizeProducts("COP-DEM_GLO-90-DTED", [
      { Id: "a", Name: "first-copy", GeoFootprint: footprint },
      { Id: "b", Name: "second-copy", GeoFootprint: footprint },
    ]);
    expect(result.catalogueProductCount).toBe(2);
    expect(result.turkeyBboxProductRecordCount).toBe(2);
    expect(result.uniqueTurkeyBboxFootprintCount).toBe(1);
    expect(result.duplicateFootprintRecordCount).toBe(1);
  });

  test("retains provenance metadata and filters Turkey bbox candidates", () => {
    const result = summarizeProducts("COP-DEM_GLO-90-DTED", [
      { Id: "a", Name: "tile-a", S3Path: "/eodata/a", Checksum: "abc", GeoFootprint: { type: "Polygon", coordinates: [[[30, 36], [31, 36], [31, 37], [30, 37], [30, 36]]] } },
      { Id: "b", Name: "tile-b", GeoFootprint: { type: "Polygon", coordinates: [[[1, 1], [2, 1], [2, 2], [1, 2], [1, 1]]] } },
      { Id: "c", Name: "tile-c" },
    ]);
    expect(result.catalogueProductCount).toBe(3);
    expect(result.turkeyBboxProductRecordCount).toBe(1);
    expect(result.uniqueTurkeyBboxFootprintCount).toBe(1);
    expect(result.duplicateFootprintRecordCount).toBe(0);
    expect(result.missingFootprintCount).toBe(1);
    expect(result.candidates[0].checksum).toBe("abc");
    expect(result.candidates[0].s3Path).toBe("/eodata/a");
  });
});
