import { useEffect, useState } from 'react';
import type { Feature, FeatureCollection, Geometry } from 'geojson';
import { analyzeLocation, type SolarAnalysisResult } from './solarEngine';

export interface ProvinceProps {
  id: string;
  code: number;
  name: string;
  role: 'turkey' | 'northern_cyprus' | 'neighbor';
  centroid: [number, number];
}

export interface DistrictProps {
  id: string;
  provinceId: string;
  provinceName: string;
  name: string;
  centroid: [number, number];
}

export interface PhysicalCollection {
  rivers: FeatureCollection<Geometry, { name: string; scalerank: number }>;
  lakes: FeatureCollection<Geometry, { name: string }>;
  peaks: FeatureCollection<Geometry, { name: string; elevation: number }>;
  regions: FeatureCollection<Geometry, { name: string; type: string }>;
}

export interface AtlasDataset {
  provinces: Feature<Geometry, ProvinceProps>[];
  neighborCyprus: Feature<Geometry, ProvinceProps> | null;
  districts: Feature<Geometry, DistrictProps>[];
  neighbors: Feature<Geometry, { code: string; name: string }>[];
  physical: PhysicalCollection;
  provinceAnalysis: Map<string, SolarAnalysisResult>;
  districtAnalysis: Map<string, SolarAnalysisResult>;
  districtsByProvince: Map<string, Feature<Geometry, DistrictProps>[]>;
  allAnalyses: SolarAnalysisResult[];
}

export function useGeoData() {
  const [data, setData] = useState<AtlasDataset | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const [provRes, distRes, neighRes, physRes] = await Promise.all([
          fetch(`${import.meta.env.BASE_URL}data/provinces.json`),
          fetch(`${import.meta.env.BASE_URL}data/districts.json`),
          fetch(`${import.meta.env.BASE_URL}data/neighbors.json`),
          fetch(`${import.meta.env.BASE_URL}data/physical.json`),
        ]);
        if (!provRes.ok || !distRes.ok || !neighRes.ok || !physRes.ok) {
          throw new Error('Failed to load cartographic datasets');
        }

        const [provJson, distJson, neighJson, physJson] = await Promise.all([
          provRes.json() as Promise<FeatureCollection<Geometry, ProvinceProps>>,
          distRes.json() as Promise<FeatureCollection<Geometry, DistrictProps>>,
          neighRes.json() as Promise<FeatureCollection<Geometry, { code: string; name: string }>>,
          physRes.json() as Promise<PhysicalCollection>,
        ]);

        if (!active) return;

        const analyzableProvs = provJson.features.filter(
          (f) => f.properties.role === 'turkey' || f.properties.role === 'northern_cyprus'
        );
        const neighborCyprus = provJson.features.find((f) => f.properties.role === 'neighbor') || null;

        const districtAnalysis = new Map<string, SolarAnalysisResult>();
        const districtsByProvince = new Map<string, Feature<Geometry, DistrictProps>[]>();

        for (const df of distJson.features) {
          const p = df.properties;
          const [lon, lat] = p.centroid || [35, 39];
          const res = analyzeLocation({
            id: p.id,
            name: p.name,
            provinceId: p.provinceId,
            provinceName: p.provinceName,
            isDistrict: true,
            lon,
            lat,
          });
          districtAnalysis.set(p.id, res);
          const list = districtsByProvince.get(p.provinceId) || [];
          list.push(df);
          districtsByProvince.set(p.provinceId, list);
        }

        const provinceAnalysis = new Map<string, SolarAnalysisResult>();
        for (const pf of analyzableProvs) {
          const p = pf.properties;
          const childDistricts = (districtsByProvince.get(p.id) || [])
            .map((d) => districtAnalysis.get(d.properties.id)!)
            .filter(Boolean);

          const [lon, lat] = p.centroid || [35, 39];
          const base = analyzeLocation({
            id: p.id,
            name: p.name,
            provinceId: p.id,
            provinceName: p.name,
            isDistrict: false,
            lon,
            lat,
          });

          // Aggregate real district metrics into province summary if districts exist
          if (childDistricts.length > 0) {
            const avg = (fn: (x: SolarAnalysisResult) => number) =>
              childDistricts.reduce((s, d) => s + fn(d), 0) / childDistricts.length;

            const ghi = Math.round(avg((d) => d.ghi));
            const pvout = Math.round(avg((d) => d.pvout));
            const sunshineHours = Math.round(avg((d) => d.sunshineHours));
            const elevation = Math.round(avg((d) => d.elevation));
            const slopeDeg = +avg((d) => d.slopeDeg).toFixed(1);
            const scoreUtility = Math.round(avg((d) => d.scoreUtility));
            const scoreRooftop = Math.round(avg((d) => d.scoreRooftop));
            const paybackUtility = +avg((d) => d.paybackUtility).toFixed(1);
            const paybackRooftop = +avg((d) => d.paybackRooftop).toFixed(1);
            const capacityFactor = +avg((d) => d.capacityFactor).toFixed(1);

            const classify = (sc: number) =>
              sc >= 82 ? 'optimal' : sc >= 66 ? 'suitable' : sc >= 50 ? 'moderate' : sc >= 34 ? 'marginal' : 'unsuitable';

            provinceAnalysis.set(p.id, {
              ...base,
              ghi,
              pvout,
              sunshineHours,
              elevation,
              slopeDeg,
              slopeClass: slopeDeg < 3.5 ? 'flat' : slopeDeg < 8 ? 'gentle' : slopeDeg < 14 ? 'hilly' : 'steep',
              capacityFactor,
              scoreUtility,
              scoreRooftop,
              paybackUtility,
              paybackRooftop,
              verdictUtility: classify(scoreUtility),
              verdictRooftop: classify(scoreRooftop),
              annualMwh1Mw: pvout,
              annualKwh10Kw: pvout * 10,
              irrBaseUtility: +avg((d) => d.irrBaseUtility).toFixed(1),
              slopeDeductionUtility: +avg((d) => d.slopeDeductionUtility).toFixed(1),
              biomeDeductionUtility: +avg((d) => d.biomeDeductionUtility).toFixed(1),
              irrBaseRooftop: +avg((d) => d.irrBaseRooftop).toFixed(1),
              slopeDeductionRooftop: +avg((d) => d.slopeDeductionRooftop).toFixed(1),
            });
          } else {
            provinceAnalysis.set(p.id, base);
          }
        }

        const allAnalyses = [
          ...Array.from(provinceAnalysis.values()),
          ...Array.from(districtAnalysis.values()),
        ];

        setData({
          provinces: analyzableProvs,
          neighborCyprus,
          districts: distJson.features,
          neighbors: neighJson.features,
          physical: physJson,
          provinceAnalysis,
          districtAnalysis,
          districtsByProvince,
          allAnalyses,
        });
        setLoading(false);
      } catch (err) {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unknown dataset error');
        setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  return { data, loading, error };
}
