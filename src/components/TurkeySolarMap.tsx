import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { geoMercator, geoPath } from 'd3-geo';
import { Minus, Plus, RotateCcw } from 'lucide-react';
import type { Lang, TranslationDict } from '../i18n/translations';
import type { AtlasDataset } from '../data/useGeoData';
import {
  ANATOLIAN_PEAKS,
  MOUNTAIN_RIDGES,
  SUPPLEMENTAL_RIVERS,
  VEGETATION_ZONES,
  localizeLakeName,
  localizeRiverName,
} from '../data/geographyFeatures';
import {
  getActivePayback,
  getActiveScore,
  getActiveVerdict,
  getBiomeColor,
  getFeasibilityColor,
  getIrradianceColor,
  getPaybackColor,
  type InstallScale,
  type SolarAnalysisResult,
  type VerdictKey,
} from '../data/solarEngine';

export type MapColorMode = 'feasibility' | 'irradiance' | 'payback' | 'topography';

export interface MapLayerToggles {
  borders: boolean;
  districts: boolean;
  rivers: boolean;
  mountains: boolean;
  vegetation: boolean;
  labels: boolean;
}

interface TransformState {
  x: number;
  y: number;
  k: number;
}

interface ViewBoxBounds {
  minX: number;
  minY: number;
  maxX: number;
  maxY: number;
}

interface TurkeySolarMapProps {
  dataset: AtlasDataset;
  t: TranslationDict;
  lang: Lang;
  isDark: boolean;
  scale: InstallScale;
  mapMode: MapColorMode;
  layers: MapLayerToggles;
  selectedProvinceId: string | null;
  selectedDistrictId: string | null;
  flyToTrigger: { lon: number; lat: number; zoom: number; nonce: number } | null;
  onSelectProvince: (provinceId: string) => void;
  onSelectDistrict: (districtId: string, provinceId: string) => void;
  onResetSelection: () => void;
}

const SVG_WIDTH = 1200;
const SVG_HEIGHT = 680;

const OVERVIEW_PROVINCE_IDS = new Set([
  '34', '06', '35', '07', '42', '63', '01', '16', '25', '65', '21', '61', '55', '38', '27', '48', '33', '44', 'NCY',
]);

function verdictText(v: VerdictKey, t: TranslationDict): string {
  switch (v) {
    case 'optimal': return t.verdictOptimal;
    case 'suitable': return t.verdictSuitable;
    case 'moderate': return t.verdictModerate;
    case 'marginal': return t.verdictMarginal;
    case 'unsuitable': return t.verdictUnsuitable;
  }
}

function getLodBucket(k: number): number {
  if (k < 1.55) return 0; // National overview
  if (k < 2.0) return 1;  // Regional + all province labels + ridges
  if (k < 2.9) return 2;  // District polygons + secondary rivers + biomes
  if (k < 3.8) return 3;  // District labels
  return 4;               // District GHI + detailed zoom
}

function buildRidgeHachures(projectedPts: [number, number][], tickLen: number): string {
  if (projectedPts.length < 2) return '';
  let d = '';
  for (let i = 0; i < projectedPts.length - 1; i++) {
    const [x1, y1] = projectedPts[i];
    const [x2, y2] = projectedPts[i + 1];
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy);
    if (len < 2) continue;
    const nx = -dy / len;
    const ny = dx / len;
    const steps = Math.max(2, Math.floor(len / 8));
    for (let s = 0; s <= steps; s++) {
      const f = s / steps;
      const px = x1 + dx * f;
      const py = y1 + dy * f;
      const tLen = tickLen * (0.75 + 0.35 * Math.sin(s * 1.7 + i));
      d += `M${(px - nx * tLen).toFixed(1)},${(py - ny * tLen).toFixed(1)}L${(px + nx * tLen).toFixed(1)},${(py + ny * tLen).toFixed(1)}`;
    }
  }
  return d;
}

function computeVisibleBounds(tr: TransformState): ViewBoxBounds {
  const pad = 80 / tr.k;
  return {
    minX: -tr.x / tr.k - pad,
    minY: -tr.y / tr.k - pad,
    maxX: (SVG_WIDTH - tr.x) / tr.k + pad,
    maxY: (SVG_HEIGHT - tr.y) / tr.k + pad,
  };
}

export function TurkeySolarMap({
  dataset,
  t,
  lang,
  isDark,
  scale,
  mapMode,
  layers,
  selectedProvinceId,
  selectedDistrictId,
  flyToTrigger,
  onSelectProvince,
  onSelectDistrict,
  onResetSelection,
}: TurkeySolarMapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const mapGroupRef = useRef<SVGGElement>(null);
  const tooltipRef = useRef<HTMLDivElement>(null);
  const cursorLabelRef = useRef<HTMLSpanElement>(null);
  const zoomLabelRef = useRef<HTMLSpanElement>(null);

  const transformRef = useRef<TransformState>({ x: 0, y: 0, k: 1 });
  const animFrameRef = useRef<number | null>(null);
  const lodTimerRef = useRef<number | null>(null);

  // Coarse LOD state (only updates when crossing zoom buckets or ending a pan/zoom)
  const [lodState, setLodState] = useState<{ lod: number; k: number; viewBounds: ViewBoxBounds }>({
    lod: 0,
    k: 1,
    viewBounds: { minX: -80, minY: -80, maxX: SVG_WIDTH + 80, maxY: SVG_HEIGHT + 80 },
  });

  // Hover state updated only when pointer enters a DIFFERENT polygon (zero updates on pixel move!)
  const [hoveredItem, setHoveredItem] = useState<SolarAnalysisResult | null>(null);
  const hoveredIdRef = useRef<string | null>(null);
  const pointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });

  const pointersRef = useRef(new Map<number, { x: number; y: number }>());
  const dragStateRef = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    origTx: number;
    origTy: number;
    moved: boolean;
  }>({ active: false, startX: 0, startY: 0, origTx: 0, origTy: 0, moved: false });

  // Mercator projection fitted cleanly to Turkiye + Northern Cyprus
  const { projection, pathGen } = useMemo(() => {
    const fc = {
      type: 'FeatureCollection' as const,
      features: dataset.provinces,
    };
    const proj = geoMercator().fitExtent(
      [
        [44, 34],
        [SVG_WIDTH - 44, SVG_HEIGHT - 36],
      ],
      fc
    );
    const pg = geoPath(proj);
    return { projection: proj, pathGen: pg };
  }, [dataset.provinces]);

  const clampTransform = useCallback((tx: number, ty: number, k: number): TransformState => {
    const clampedK = Math.max(1, Math.min(12, k));
    const maxPanX = SVG_WIDTH * 0.45 * clampedK;
    const minPanX = SVG_WIDTH - SVG_WIDTH * clampedK - SVG_WIDTH * 0.45 * clampedK;
    const maxPanY = SVG_HEIGHT * 0.45 * clampedK;
    const minPanY = SVG_HEIGHT - SVG_HEIGHT * clampedK - SVG_HEIGHT * 0.45 * clampedK;
    return {
      x: Math.min(maxPanX, Math.max(minPanX, tx)),
      y: Math.min(maxPanY, Math.max(minPanY, ty)),
      k: clampedK,
    };
  }, []);

  const syncLod = useCallback((tr: TransformState, immediate = false) => {
    const nextLod = getLodBucket(tr.k);
    const fineK = Math.max(1, Number(tr.k.toFixed(2)));
    const quantK = Math.max(1, Math.round(tr.k * 4) / 4);
    if (immediate) {
      if (lodTimerRef.current) window.clearTimeout(lodTimerRef.current);
      setLodState({ lod: nextLod, k: fineK, viewBounds: computeVisibleBounds(tr) });
      return;
    }
    setLodState((prev) => {
      if (prev.lod !== nextLod || Math.abs(prev.k - quantK) >= 0.35) {
        return { lod: nextLod, k: quantK, viewBounds: computeVisibleBounds(tr) };
      }
      return prev;
    });
    if (lodTimerRef.current) window.clearTimeout(lodTimerRef.current);
    lodTimerRef.current = window.setTimeout(() => {
      const cur = transformRef.current;
      setLodState({
        lod: getLodBucket(cur.k),
        k: Math.max(1, Number(cur.k.toFixed(2))),
        viewBounds: computeVisibleBounds(cur),
      });
    }, 95);
  }, []);

  const applyTransformDom = useCallback((tr: TransformState) => {
    transformRef.current = tr;
    if (mapGroupRef.current) {
      mapGroupRef.current.setAttribute(
        'transform',
        `translate(${tr.x.toFixed(2)}, ${tr.y.toFixed(2)}) scale(${tr.k.toFixed(4)})`
      );
    }
    if (zoomLabelRef.current) {
      zoomLabelRef.current.textContent = `${t.zoomLevelLabel}: ${tr.k.toFixed(1)}x`;
    }
  }, [t.zoomLevelLabel]);

  const animateTo = useCallback(
    (target: TransformState) => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      const start = { ...transformRef.current };
      const startTime = performance.now();
      const duration = 320;

      const step = (now: number) => {
        const elapsed = now - startTime;
        const p = Math.min(1, elapsed / duration);
        const ease = 1 - Math.pow(1 - p, 3);
        const next = clampTransform(
          start.x + (target.x - start.x) * ease,
          start.y + (target.y - start.y) * ease,
          start.k + (target.k - start.k) * ease
        );
        applyTransformDom(next);
        if (p < 1) {
          animFrameRef.current = requestAnimationFrame(step);
        } else {
          syncLod(next, true);
        }
      };
      animFrameRef.current = requestAnimationFrame(step);
    },
    [clampTransform, applyTransformDom, syncLod]
  );

  // Sync zoom label when language changes
  useEffect(() => {
    if (zoomLabelRef.current) {
      zoomLabelRef.current.textContent = `${t.zoomLevelLabel}: ${transformRef.current.k.toFixed(1)}x`;
    }
  }, [t.zoomLevelLabel]);

  // Fly to selected province/district
  useEffect(() => {
    if (!flyToTrigger) return;
    if (flyToTrigger.zoom <= 1.01) {
      animateTo({ x: 0, y: 0, k: 1 });
      return;
    }
    const pt = projection([flyToTrigger.lon, flyToTrigger.lat]);
    if (!pt) return;
    const k = flyToTrigger.zoom;
    const tx = SVG_WIDTH / 2 - pt[0] * k;
    const ty = SVG_HEIGHT / 2 - pt[1] * k;
    animateTo(clampTransform(tx, ty, k));
  }, [flyToTrigger, projection, animateTo, clampTransform]);

  // Precompute all SVG paths and bounding boxes ONCE per dataset
  const precomputed = useMemo(() => {
    const neighborPaths = dataset.neighbors.map((f, idx) => ({
      id: `${f.properties.code}-${idx}`,
      name: f.properties.name,
      d: pathGen(f) || '',
    }));

    const neighborCyprusPath = dataset.neighborCyprus
      ? {
          id: 'SCY',
          d: pathGen(dataset.neighborCyprus) || '',
        }
      : null;

    const provincePaths = dataset.provinces.map((f) => {
      const c = projection(f.properties.centroid) || [0, 0];
      return {
        props: f.properties,
        d: pathGen(f) || '',
        cx: c[0],
        cy: c[1],
      };
    });

    const districtPaths = dataset.districts.map((f) => {
      const c = projection(f.properties.centroid) || [0, 0];
      const b = pathGen.bounds(f);
      return {
        props: f.properties,
        d: pathGen(f) || '',
        cx: c[0],
        cy: c[1],
        minX: b[0][0],
        minY: b[0][1],
        maxX: b[1][0],
        maxY: b[1][1],
      };
    });

    const riverPaths = [
      ...dataset.physical.rivers.features.map((f, idx) => {
        const d = pathGen(f) || '';
        const bounds = pathGen.bounds(f);
        const mx = (bounds[0][0] + bounds[1][0]) / 2;
        const my = (bounds[0][1] + bounds[1][1]) / 2;
        return {
          id: `ne-riv-${idx}`,
          name: f.properties.name,
          scalerank: f.properties.scalerank ?? 6,
          d,
          mx,
          my,
          isSupplemental: false,
        };
      }),
      ...SUPPLEMENTAL_RIVERS.map((r) => {
        const line = {
          type: 'Feature' as const,
          properties: {},
          geometry: { type: 'LineString' as const, coordinates: r.coords },
        };
        const d = pathGen(line) || '';
        const mid = r.coords[Math.floor(r.coords.length / 2)];
        const mPt = projection(mid) || [0, 0];
        return {
          id: r.id,
          nameTr: r.nameTr,
          nameEn: r.nameEn,
          name: r.nameTr,
          scalerank: r.scalerank,
          d,
          mx: mPt[0],
          my: mPt[1],
          isSupplemental: true,
        };
      }),
    ];

    const lakePaths = dataset.physical.lakes.features.map((f, idx) => {
      const c = pathGen.centroid(f);
      return {
        id: `lake-${idx}`,
        name: f.properties.name,
        d: pathGen(f) || '',
        cx: Number.isFinite(c[0]) ? c[0] : 0,
        cy: Number.isFinite(c[1]) ? c[1] : 0,
      };
    });

    const ridgePaths = MOUNTAIN_RIDGES.map((r) => {
      const projPts = r.coords
        .map((c) => projection(c))
        .filter((p): p is [number, number] => Boolean(p));
      const spineD = projPts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join('');
      const hachureD = buildRidgeHachures(projPts, r.widthClass === 'major' ? 5.0 : 3.5);
      return { ...r, spineD, hachureD };
    });

    const peakPoints = ANATOLIAN_PEAKS.map((pk) => {
      const pt = projection([pk.lon, pk.lat]) || [0, 0];
      return { ...pk, px: pt[0], py: pt[1] };
    });

    const vegetationPaths = VEGETATION_ZONES.map((vz) => {
      const poly = {
        type: 'Feature' as const,
        properties: {},
        geometry: { type: 'Polygon' as const, coordinates: [vz.ring] },
      };
      const c = pathGen.centroid(poly);
      return {
        ...vz,
        d: pathGen(poly) || '',
        cx: Number.isFinite(c[0]) ? c[0] : 0,
        cy: Number.isFinite(c[1]) ? c[1] : 0,
      };
    });

    const graticuleLines: { id: string; d: string }[] = [];
    for (let lon = 26; lon <= 44; lon += 2) {
      const pts: [number, number][] = [];
      for (let lat = 34; lat <= 43; lat += 1) {
        const p = projection([lon, lat]);
        if (p) pts.push(p);
      }
      if (pts.length > 1) {
        graticuleLines.push({
          id: `lon-${lon}`,
          d: pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(''),
        });
      }
    }
    for (let lat = 35; lat <= 42; lat += 1) {
      const pts: [number, number][] = [];
      for (let lon = 24; lon <= 46; lon += 2) {
        const p = projection([lon, lat]);
        if (p) pts.push(p);
      }
      if (pts.length > 1) {
        graticuleLines.push({
          id: `lat-${lat}`,
          d: pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p[0].toFixed(1)},${p[1].toFixed(1)}`).join(''),
        });
      }
    }

    const seaLabels = [
      { id: 'sea-black', lon: 34.8, lat: 42.65, text: t.seaBlackSea },
      { id: 'sea-marmara', lon: 28.25, lat: 40.72, text: t.seaMarmara },
      { id: 'sea-aegean', lon: 25.15, lat: 38.25, text: t.seaAegean },
      { id: 'sea-med', lon: 30.9, lat: 35.45, text: t.seaMed },
    ].map((s) => {
      const pt = projection([s.lon, s.lat]) || [0, 0];
      return { ...s, px: pt[0], py: pt[1] };
    });

    return {
      neighborPaths,
      neighborCyprusPath,
      provincePaths,
      districtPaths,
      riverPaths,
      lakePaths,
      ridgePaths,
      peakPoints,
      vegetationPaths,
      graticuleLines,
      seaLabels,
    };
  }, [dataset, pathGen, projection, t.seaBlackSea, t.seaMarmara, t.seaAegean, t.seaMed]);

  const clientToSvgPoint = useCallback((clientX: number, clientY: number): [number, number] | null => {
    const svg = svgRef.current;
    if (!svg) return null;
    const rect = svg.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    const fitScale = Math.min(rect.width / SVG_WIDTH, rect.height / SVG_HEIGHT);
    const offsetX = (rect.width - SVG_WIDTH * fitScale) / 2;
    const offsetY = (rect.height - SVG_HEIGHT * fitScale) / 2;
    return [(clientX - rect.left - offsetX) / fitScale, (clientY - rect.top - offsetY) / fitScale];
  }, []);

  // Multiply the zoom level while keeping the point under the cursor fixed
  const zoomAt = useCallback(
    (clientX: number, clientY: number, factor: number) => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
      const pt = clientToSvgPoint(clientX, clientY);
      if (!pt) return;
      const cur = transformRef.current;
      const nextK = Math.max(1, Math.min(12, cur.k * factor));
      const ratio = nextK / cur.k;
      const next = clampTransform(pt[0] - (pt[0] - cur.x) * ratio, pt[1] - (pt[1] - cur.y) * ratio, nextK);
      applyTransformDom(next);
      syncLod(next, false);
    },
    [clientToSvgPoint, clampTransform, applyTransformDom, syncLod]
  );

  // Native non-passive listeners: React's onWheel cannot preventDefault, and Safari
  // reports trackpad pinch as gesture events. Without these the whole page zooms.
  useEffect(() => {
    const el = svgRef.current?.parentElement;
    if (!el) return;
    let lastScale = 1;

    const onWheel = (e: WheelEvent) => {
      e.preventDefault();
      const delta = e.deltaY * (e.deltaMode === 1 ? 16 : 1);
      // ctrlKey marks a trackpad pinch in Chrome, Edge and Firefox (small deltas)
      const speed = e.ctrlKey ? 0.01 : 0.0015;
      zoomAt(e.clientX, e.clientY, Math.exp(-Math.max(-100, Math.min(100, delta)) * speed));
    };
    const onGestureStart = (e: Event) => {
      e.preventDefault();
      lastScale = 1;
    };
    const onGestureChange = (e: Event) => {
      e.preventDefault();
      // Touch screens are handled by the pointer events below
      if (pointersRef.current.size > 0) return;
      const g = e as Event & { scale: number; clientX: number; clientY: number };
      zoomAt(g.clientX, g.clientY, g.scale / lastScale);
      lastScale = g.scale;
    };

    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('gesturestart', onGestureStart, { passive: false });
    el.addEventListener('gesturechange', onGestureChange, { passive: false });
    return () => {
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('gesturestart', onGestureStart);
      el.removeEventListener('gesturechange', onGestureChange);
    };
  }, [zoomAt]);

  const handlePointerDown = useCallback((e: React.PointerEvent<SVGSVGElement>) => {
    if (e.button !== 0) return;
    if (e.pointerType === 'touch') {
      // A new primary touch means no other finger is down; drop stale entries
      if (e.isPrimary) pointersRef.current.clear();
      pointersRef.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
      if (pointersRef.current.size > 1) {
        // Second finger: stop dragging and make sure no click fires
        dragStateRef.current.active = false;
        dragStateRef.current.moved = true;
        return;
      }
    }
    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origTx: transformRef.current.x,
      origTy: transformRef.current.y,
      moved: false,
    };
  }, []);

  const handlePointerMove = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      pointerPosRef.current = { x: e.clientX, y: e.clientY };

      // Move tooltip directly on GPU without React render
      if (tooltipRef.current && hoveredIdRef.current) {
        const tx = Math.min(window.innerWidth - 230, e.clientX + 14);
        const ty = Math.max(60, e.clientY - 12);
        tooltipRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
      }

      // Update cursor geo label directly via DOM ref without React render
      if (cursorLabelRef.current && projection.invert) {
        const pt = clientToSvgPoint(e.clientX, e.clientY);
        if (pt) {
          const cur = transformRef.current;
          const geo = projection.invert([(pt[0] - cur.x) / cur.k, (pt[1] - cur.y) / cur.k]);
          if (geo && Number.isFinite(geo[0]) && Number.isFinite(geo[1])) {
            cursorLabelRef.current.textContent = `· ${geo[1].toFixed(2)}°N, ${geo[0].toFixed(2)}°E`;
          }
        }
      }

      const pointers = pointersRef.current;
      const prev = pointers.get(e.pointerId);
      if (prev) {
        const before = Array.from(pointers.values());
        pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
        if (pointers.size === 2) {
          const after = Array.from(pointers.values());
          const dist = (p: typeof after) => Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y);
          const d0 = dist(before);
          if (d0 > 0) {
            zoomAt((after[0].x + after[1].x) / 2, (after[0].y + after[1].y) / 2, dist(after) / d0);
          }
          return;
        }
      }

      const ds = dragStateRef.current;
      if (!ds.active) return;

      const dx = e.clientX - ds.startX;
      const dy = e.clientY - ds.startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        // Capture only once a real drag starts; capturing on pointer down
        // would swallow clicks on provinces and districts.
        if (!ds.moved) e.currentTarget.setPointerCapture(e.pointerId);
        ds.moved = true;
      }
      if (!ds.moved) return;

      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect) return;
      const fitScale = Math.min(rect.width / SVG_WIDTH, rect.height / SVG_HEIGHT);
      const next = clampTransform(ds.origTx + dx / fitScale, ds.origTy + dy / fitScale, transformRef.current.k);
      applyTransformDom(next);
    },
    [clientToSvgPoint, clampTransform, applyTransformDom, projection, zoomAt]
  );

  const handlePointerUp = useCallback(
    (e: React.PointerEvent<SVGSVGElement>) => {
      pointersRef.current.delete(e.pointerId);
      if (dragStateRef.current.active) {
        const wasMoved = dragStateRef.current.moved;
        dragStateRef.current.active = false;
        try {
          (e.currentTarget as Element).releasePointerCapture(e.pointerId);
        } catch {
          // ignore
        }
        if (wasMoved && transformRef.current.k >= 1.55) {
          syncLod(transformRef.current, true);
        }
      }
    },
    [syncLod]
  );

  const zoomByCenter = useCallback(
    (factor: number) => {
      const cur = transformRef.current;
      const nextK = Math.max(1, Math.min(12, cur.k * factor));
      const ratio = nextK / cur.k;
      const cx = SVG_WIDTH / 2;
      const cy = SVG_HEIGHT / 2;
      animateTo(clampTransform(cx - (cx - cur.x) * ratio, cy - (cy - cur.y) * ratio, nextK));
    },
    [animateTo, clampTransform]
  );

  const handleHoverEnter = useCallback((analysis: SolarAnalysisResult | undefined) => {
    if (!analysis) return;
    if (hoveredIdRef.current === analysis.id) return;
    hoveredIdRef.current = analysis.id;
    setHoveredItem(analysis);
    if (tooltipRef.current) {
      const tx = Math.min(window.innerWidth - 230, pointerPosRef.current.x + 14);
      const ty = Math.max(60, pointerPosRef.current.y - 12);
      tooltipRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0)`;
    }
  }, []);

  const handleHoverLeave = useCallback(() => {
    hoveredIdRef.current = null;
    setHoveredItem(null);
  }, []);

  const handleProvinceClick = useCallback(
    (provinceId: string) => {
      if (dragStateRef.current.moved) return;
      onSelectProvince(provinceId);
    },
    [onSelectProvince]
  );

  const handleDistrictClick = useCallback(
    (districtId: string, provinceId: string) => {
      if (dragStateRef.current.moved) return;
      onSelectDistrict(districtId, provinceId);
    },
    [onSelectDistrict]
  );

  const legendItems = useMemo(() => {
    if (mapMode === 'feasibility') {
      return [
        { color: '#1B6B45', label: t.verdictOptimal },
        { color: '#4B8B63', label: t.verdictSuitable },
        { color: '#9B998E', label: t.verdictModerate },
        { color: '#C2594B', label: t.verdictMarginal },
        { color: '#982727', label: t.verdictUnsuitable },
      ];
    }
    if (mapMode === 'irradiance') {
      return [
        { color: '#1B6B45', label: '1.880+ kWh/m²' },
        { color: '#3E7F57', label: '1.760–1.879' },
        { color: '#679B79', label: '1.640–1.759' },
        { color: '#9B998E', label: '1.500–1.639' },
        { color: '#C2594B', label: '1.360–1.499' },
        { color: '#982727', label: '<1.360' },
      ];
    }
    if (mapMode === 'payback') {
      return [
        { color: '#1B6B45', label: `≤4.3 ${t.unitYears}` },
        { color: '#4B8B63', label: `4.4–5.0 ${t.unitYears}` },
        { color: '#9B998E', label: `5.1–5.8 ${t.unitYears}` },
        { color: '#C2594B', label: `5.9–6.8 ${t.unitYears}` },
        { color: '#982727', label: `>6.8 ${t.unitYears}` },
      ];
    }
    return [
      { color: getBiomeColor('steppe'), label: t.biomeSteppe },
      { color: getBiomeColor('semiAridPlain'), label: t.biomeSemiAridPlain },
      { color: getBiomeColor('blackSeaForest'), label: t.biomeBlackSeaForest },
      { color: getBiomeColor('medMaquis'), label: t.biomeMedMaquis },
      { color: getBiomeColor('aegeanOlive'), label: t.biomeAegeanOlive },
      { color: getBiomeColor('alpine'), label: t.biomeAlpine },
    ];
  }, [mapMode, t]);

  return (
    <div
      className="relative w-full h-full bg-[#D8E4E8] dark:bg-[#0F1D24] overflow-hidden select-none"
      onMouseLeave={() => {
        hoveredIdRef.current = null;
        setHoveredItem(null);
        if (cursorLabelRef.current) cursorLabelRef.current.textContent = '';
      }}
    >
      {/* Top-right Zoom & Reset Controls */}
      <div className="absolute top-3 right-3 z-10 flex flex-col gap-1 bg-[#FCFBF7]/95 dark:bg-[#181F1D]/95 border border-[#D8D0C1] dark:border-[#2E3834] rounded p-1 shadow-xs">
        <button
          type="button"
          onClick={() => zoomByCenter(1.45)}
          title={t.zoomIn}
          aria-label={t.zoomIn}
          className="w-8 h-8 flex items-center justify-center rounded text-[#1C2321] dark:text-[#ECE9E0] hover:bg-[#EBE5D8] dark:hover:bg-[#222B28] transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4" />
        </button>
        <button
          type="button"
          onClick={() => zoomByCenter(1 / 1.45)}
          title={t.zoomOut}
          aria-label={t.zoomOut}
          className="w-8 h-8 flex items-center justify-center rounded text-[#1C2321] dark:text-[#ECE9E0] hover:bg-[#EBE5D8] dark:hover:bg-[#222B28] transition-colors cursor-pointer"
        >
          <Minus className="w-4 h-4" />
        </button>
        <div className="h-px bg-[#D8D0C1] dark:bg-[#2E3834] mx-1" />
        <button
          type="button"
          onClick={() => {
            animateTo({ x: 0, y: 0, k: 1 });
            onResetSelection();
          }}
          title={t.resetView}
          aria-label={t.resetView}
          className="w-8 h-8 flex items-center justify-center rounded text-[#1C2321] dark:text-[#ECE9E0] hover:bg-[#EBE5D8] dark:hover:bg-[#222B28] transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Main Vector Cartography Canvas */}
      <svg
        ref={svgRef}
        viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        onDoubleClick={(e) => {
          const pt = clientToSvgPoint(e.clientX, e.clientY);
          if (!pt) return;
          const cur = transformRef.current;
          const nextK = Math.min(12, cur.k * 1.85);
          const ratio = nextK / cur.k;
          animateTo(clampTransform(pt[0] - (pt[0] - cur.x) * ratio, pt[1] - (pt[1] - cur.y) * ratio, nextK));
        }}
      >
        <defs>
          <pattern id="pat-blackSeaForest" width="14" height="14" patternUnits="userSpaceOnUse">
            <path d="M4 10 L6.5 4 L9 10 Z" fill="#1A4230" fillOpacity="0.55" />
            <path d="M10 12 L11.8 7.5 L13.5 12 Z" fill="#23543E" fillOpacity="0.45" />
          </pattern>

          <pattern id="pat-medMaquis" width="16" height="14" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="5" r="1.3" fill="#3B5B35" fillOpacity="0.4" />
            <path d="M11 5 L12.5 2 L14 5 Z" fill="#3B5B35" fillOpacity="0.42" />
          </pattern>

          <pattern id="pat-aegeanOlive" width="14" height="14" patternUnits="userSpaceOnUse">
            <circle cx="4" cy="4" r="1.1" fill="#526938" fillOpacity="0.38" />
            <circle cx="11" cy="10" r="1.1" fill="#526938" fillOpacity="0.35" />
          </pattern>

          <pattern id="pat-steppe" width="16" height="12" patternUnits="userSpaceOnUse">
            <path d="M2 5 L6 5 M9 10 L14 10" stroke="#7A6538" strokeWidth="0.6" strokeOpacity="0.3" />
          </pattern>

          <pattern id="pat-semiAridPlain" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="3" cy="3" r="0.55" fill="#855E2D" fillOpacity="0.35" />
            <circle cx="9" cy="8" r="0.55" fill="#855E2D" fillOpacity="0.35" />
          </pattern>

          <pattern id="pat-alpine" width="14" height="14" patternUnits="userSpaceOnUse">
            <path d="M2 10 L5 6 L8 10" stroke="#57534E" strokeWidth="0.65" fill="none" strokeOpacity="0.35" />
          </pattern>
        </defs>

        <rect width={SVG_WIDTH} height={SVG_HEIGHT} fill={isDark ? '#0F1D24' : '#D8E4E8'} />

        <g ref={mapGroupRef} transform="translate(0, 0) scale(1)">
          <MemoizedMapLayers
            precomputed={precomputed}
            dataset={dataset}
            lang={lang}
            isDark={isDark}
            scale={scale}
            mapMode={mapMode}
            layers={layers}
            selectedProvinceId={selectedProvinceId}
            selectedDistrictId={selectedDistrictId}
            lodState={lodState}
            onHoverEnter={handleHoverEnter}
            onHoverLeave={handleHoverLeave}
            onProvinceClick={handleProvinceClick}
            onDistrictClick={handleDistrictClick}
          />
        </g>

        {/* Cartographic Compass Rose */}
        <g transform="translate(46, 582)" pointerEvents="none" opacity={0.88}>
          <circle
            cx="0"
            cy="0"
            r="18"
            fill={isDark ? '#181F1D' : '#FCFBF7'}
            fillOpacity="0.92"
            stroke={isDark ? '#4A5751' : '#8C8374'}
            strokeWidth="0.9"
          />
          <polygon points="0,-14 3.2,-3 0,-5 -3.2,-3" fill={isDark ? '#ECE9E0' : '#1C2321'} />
          <polygon points="0,14 3.2,3 0,5 -3.2,3" fill={isDark ? '#7B8580' : '#8C8374'} />
          <polygon points="14,0 3,3 5,0 3,-3" fill={isDark ? '#7B8580' : '#8C8374'} />
          <polygon points="-14,0 -3,3 -5,0 -3,-3" fill={isDark ? '#7B8580' : '#8C8374'} />
          <text
            x="0"
            y="-20.5"
            textAnchor="middle"
            fontSize="8"
            fontWeight="700"
            fill={isDark ? '#ECE9E0' : '#1C2321'}
          >
            {lang === 'tr' ? 'K' : 'N'}
          </text>
        </g>
      </svg>

      {/* Bottom-Left Scale & Cursor Coordinates HUD (DOM-updated at 60 FPS) */}
      <div className="pointer-events-none absolute bottom-3 left-3 z-10 flex items-center gap-2 bg-[#FCFBF7]/95 dark:bg-[#181F1D]/95 border border-[#D8D0C1] dark:border-[#2E3834] px-3 py-1.5 rounded text-[11px] font-mono-tabular text-[#4C5652] dark:text-[#CBD3CE]">
        <span ref={zoomLabelRef}>{t.zoomLevelLabel}: 1.0x</span>
        <span ref={cursorLabelRef} />
      </div>

      {/* Bottom-Right Map Legend */}
      <div className="pointer-events-none absolute bottom-3 right-3 z-10 bg-[#FCFBF7]/95 dark:bg-[#181F1D]/95 border border-[#D8D0C1] dark:border-[#2E3834] px-3 py-2 rounded max-w-md">
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[#353D39] dark:text-[#ECE9E0]">
          {legendItems.map((item) => (
            <div key={item.label} className="flex items-center gap-1.5 whitespace-nowrap">
              <span
                className="w-2.5 h-2.5 rounded-xs border border-black/15 dark:border-white/15 shrink-0"
                style={{ backgroundColor: item.color }}
              />
              <span>{item.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Hover Tooltip (Positioned via translate3d without SVG re-render) */}
      <div
        ref={tooltipRef}
        className={`pointer-events-none fixed top-0 left-0 z-50 bg-[#1C2321] text-[#FCFBF7] px-3 py-2 rounded shadow-lg border border-[#3B4440] text-xs min-w-[205px] will-change-transform ${
          hoveredItem ? 'opacity-100' : 'opacity-0'
        }`}
        style={{ transform: 'translate3d(-9999px, -9999px, 0)' }}
      >
        {hoveredItem && (
          <>
            <div className="font-semibold text-sm leading-tight">
              {hoveredItem.name === 'Kuzey Kıbrıs' ? t.northernCyprus : hoveredItem.name}
            </div>
            <div className="text-[11px] text-[#C2C7C4] mb-1.5">
              {hoveredItem.isDistrict
                ? `${
                    hoveredItem.provinceName === 'Kuzey Kıbrıs'
                      ? t.northernCyprus
                      : hoveredItem.provinceName
                  } · ${lang === 'tr' ? hoveredItem.regionNameTr : hoveredItem.regionNameEn}`
                : lang === 'tr'
                ? hoveredItem.regionNameTr
                : hoveredItem.regionNameEn}
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-0.5 font-mono-tabular text-[11px] border-t border-white/15 pt-1.5">
              <span className="text-[#C2C7C4]">{t.colVerdict}:</span>
              <span
                className={`text-right font-semibold ${
                  getActiveScore(hoveredItem, scale) >= 66
                    ? 'text-emerald-300'
                    : getActiveScore(hoveredItem, scale) >= 50
                    ? 'text-stone-300'
                    : 'text-red-300'
                }`}
              >
                {verdictText(getActiveVerdict(hoveredItem, scale), t)}
              </span>
              <span className="text-[#C2C7C4]">GHI:</span>
              <span className="text-right">{hoveredItem.ghi} kWh/m²</span>
              <span className="text-[#C2C7C4]">{t.colPayback}:</span>
              <span className="text-right">
                {getActivePayback(hoveredItem, scale)} {t.unitYears}
              </span>
              <span className="text-[#C2C7C4]">{t.metricScore}:</span>
              <span className="text-right font-semibold">
                {getActiveScore(hoveredItem, scale)} / 100
              </span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

interface MemoizedMapLayersProps {
  precomputed: {
    neighborPaths: { id: string; name: string; d: string }[];
    neighborCyprusPath: { id: string; d: string } | null;
    provincePaths: { props: any; d: string; cx: number; cy: number }[];
    districtPaths: {
      props: any;
      d: string;
      cx: number;
      cy: number;
      minX: number;
      minY: number;
      maxX: number;
      maxY: number;
    }[];
    riverPaths: any[];
    lakePaths: { id: string; name: string; d: string; cx: number; cy: number }[];
    ridgePaths: any[];
    peakPoints: any[];
    vegetationPaths: any[];
    graticuleLines: { id: string; d: string }[];
    seaLabels: { id: string; text: string; px: number; py: number }[];
  };
  dataset: AtlasDataset;
  lang: Lang;
  isDark: boolean;
  scale: InstallScale;
  mapMode: MapColorMode;
  layers: MapLayerToggles;
  selectedProvinceId: string | null;
  selectedDistrictId: string | null;
  lodState: { lod: number; k: number; viewBounds: ViewBoxBounds };
  onHoverEnter: (analysis: SolarAnalysisResult | undefined) => void;
  onHoverLeave: () => void;
  onProvinceClick: (provinceId: string) => void;
  onDistrictClick: (districtId: string, provinceId: string) => void;
}

const MemoizedMapLayers = React.memo(function MemoizedMapLayers({
  precomputed,
  dataset,
  lang,
  isDark,
  scale,
  mapMode,
  layers,
  selectedProvinceId,
  selectedDistrictId,
  lodState,
  onHoverEnter,
  onHoverLeave,
  onProvinceClick,
  onDistrictClick,
}: MemoizedMapLayersProps) {
  const { lod, k: quantK, viewBounds } = lodState;
  const approxK = Math.max(1, quantK);
  const invSqrtK = 1 / Math.sqrt(approxK);
  const invK = 1 / approxK;
  const showDistrictLayer = layers.districts && (lod >= 2 || selectedProvinceId !== null);

  const getFillColor = (analysis: SolarAnalysisResult | undefined): string => {
    if (!analysis) return isDark ? '#2A332F' : '#DDD4C3';
    switch (mapMode) {
      case 'feasibility':
        return getFeasibilityColor(getActiveScore(analysis, scale));
      case 'irradiance':
        return getIrradianceColor(analysis.ghi);
      case 'payback':
        return getPaybackColor(getActivePayback(analysis, scale));
      case 'topography':
        return getBiomeColor(analysis.biome);
    }
  };

  const vegOpacity =
    mapMode === 'topography'
      ? Math.min(0.62, 0.32 + lod * 0.08)
      : Math.min(0.42, 0.08 + lod * 0.09);

  // Viewport-cull visible districts when zoomed in
  const visibleDistricts = useMemo(() => {
    if (!showDistrictLayer) return [];
    return precomputed.districtPaths.filter((d) => {
      const isInSel = d.props.provinceId === selectedProvinceId;
      if (lod < 2 && !isInSel) return false;
      if (lod >= 2) {
        if (
          d.maxX < viewBounds.minX ||
          d.minX > viewBounds.maxX ||
          d.maxY < viewBounds.minY ||
          d.minY > viewBounds.maxY
        ) {
          return false;
        }
      }
      return true;
    });
  }, [showDistrictLayer, precomputed.districtPaths, selectedProvinceId, lod, viewBounds]);

  return (
    <>
      {/* Graticule Lat/Lon Grid */}
      <g stroke={isDark ? '#1D333E' : '#BACBD1'} strokeWidth="0.6" vectorEffect="non-scaling-stroke" strokeDasharray="3 3" fill="none">
        {precomputed.graticuleLines.map((g) => (
          <path key={g.id} d={g.d} />
        ))}
      </g>

      {/* Lightweight Coastal Shelf Halo */}
      <g pointerEvents="none" fill="none" stroke={isDark ? '#162C36' : '#EBF2F4'} strokeWidth="6" strokeLinejoin="round" vectorEffect="non-scaling-stroke">
        {precomputed.provincePaths.map((p) => (
          <path key={`shelf-${p.props.id}`} d={p.d} />
        ))}
        {precomputed.neighborCyprusPath && <path d={precomputed.neighborCyprusPath.d} />}
      </g>

      {/* Neighboring Countries Context */}
      <g pointerEvents="none">
        {precomputed.neighborPaths.map((n) => (
          <path
            key={n.id}
            d={n.d}
            fill={isDark ? '#1B221F' : '#E8E1D3'}
            stroke={isDark ? '#2E3834' : '#C9C0B0'}
            strokeWidth="0.8"
            vectorEffect="non-scaling-stroke"
          />
        ))}
        {precomputed.neighborCyprusPath && (
          <path
            d={precomputed.neighborCyprusPath.d}
            fill={isDark ? '#1B221F' : '#E8E1D3'}
            stroke={isDark ? '#3B4641' : '#9C9282'}
            strokeWidth="0.9"
            vectorEffect="non-scaling-stroke"
          />
        )}
      </g>

      {/* Sea Labels */}
      <g pointerEvents="none">
        {precomputed.seaLabels.map((s) => (
          <text
            key={s.id}
            x={s.px}
            y={s.py}
            textAnchor="middle"
            fill={isDark ? '#5A8596' : '#5A7A87'}
            fontSize={Math.max(11.5 * invK, 13.5 * invSqrtK)}
            fontStyle="italic"
            fontFamily="var(--font-display)"
            letterSpacing="0.14em"
            opacity={0.85}
          >
            {s.text}
          </text>
        ))}
      </g>

      {/* Base Province Choropleth Fills */}
      <g>
        {precomputed.provincePaths.map((p) => {
          const analysis = dataset.provinceAnalysis.get(p.props.id);
          const isSelected = selectedProvinceId === p.props.id;
          return (
            <path
              key={`prov-fill-${p.props.id}`}
              d={p.d}
              fill={getFillColor(analysis)}
              fillOpacity={showDistrictLayer && (isSelected || lod >= 2) ? 0.24 : 0.88}
              stroke="none"
              className="cursor-pointer"
              onMouseEnter={() => onHoverEnter(analysis)}
              onMouseLeave={onHoverLeave}
              onClick={() => onProvinceClick(p.props.id)}
            />
          );
        })}
      </g>

      {/* Viewport-Culled District Fills */}
      {showDistrictLayer && (
        <g>
          {visibleDistricts.map((d) => {
            const isInSelectedProv = d.props.provinceId === selectedProvinceId;
            const analysis = dataset.districtAnalysis.get(d.props.id);
            const isSelectedDist = selectedDistrictId === d.props.id;
            return (
              <path
                key={`dist-fill-${d.props.id}`}
                d={d.d}
                fill={getFillColor(analysis)}
                fillOpacity={isSelectedDist ? 0.98 : isInSelectedProv ? 0.9 : 0.85}
                stroke={
                  layers.borders
                    ? isSelectedDist
                      ? isDark ? '#ECE9E0' : '#1C2321'
                      : isInSelectedProv
                      ? isDark ? '#1A211E' : '#2E3632'
                      : isDark ? '#161C1A' : '#4C544F'
                    : 'none'
                }
                strokeWidth={isSelectedDist ? 1.8 : isInSelectedProv ? 0.9 : 0.55}
                strokeOpacity={isSelectedDist ? 1 : 0.72}
                vectorEffect="non-scaling-stroke"
                className="cursor-pointer"
                onMouseEnter={() => onHoverEnter(analysis)}
                onMouseLeave={onHoverLeave}
                onClick={(e) => {
                  e.stopPropagation();
                  onDistrictClick(d.props.id, d.props.provinceId);
                }}
              />
            );
          })}
        </g>
      )}

      {/* Vegetation & Biome Patterns */}
      {layers.vegetation && (
        <g pointerEvents="none" opacity={vegOpacity}>
          {precomputed.vegetationPaths.map((vz) => {
            const patId =
              vz.biome === 'blackSeaForest'
                ? 'pat-blackSeaForest'
                : vz.biome === 'medMaquis'
                ? 'pat-medMaquis'
                : vz.biome === 'aegeanOlive'
                ? 'pat-aegeanOlive'
                : vz.biome === 'alpine'
                ? 'pat-alpine'
                : vz.biome === 'semiAridPlain' || vz.biome === 'mesaryaPlain'
                ? 'pat-semiAridPlain'
                : 'pat-steppe';
            return (
              <path
                key={vz.id}
                d={vz.d}
                fill={`url(#${patId})`}
                stroke="#3B5343"
                strokeOpacity={lod >= 2 ? 0.16 : 0.05}
                strokeWidth="0.7"
                vectorEffect="non-scaling-stroke"
                strokeDasharray="3 3"
              />
            );
          })}
        </g>
      )}

      {/* Rivers & Lakes Layer */}
      {layers.rivers && (
        <g pointerEvents="none">
          {precomputed.lakePaths.map((lk) => (
            <path
              key={lk.id}
              d={lk.d}
              fill={isDark ? '#194559' : '#87B5CA'}
              stroke={isDark ? '#3E7D9C' : '#3E748F'}
              strokeWidth="0.8"
              vectorEffect="non-scaling-stroke"
            />
          ))}

          {precomputed.riverPaths.map((rv) => {
            if (lod < 1 && rv.scalerank > 4) return null;
            if (lod < 2 && rv.scalerank > 6) return null;
            const baseW = rv.scalerank <= 3 ? 1.8 : rv.scalerank <= 5 ? 1.3 : 0.9;
            return (
              <path
                key={rv.id}
                d={rv.d}
                fill="none"
                stroke={isDark ? '#3F8FB5' : '#2E6F92'}
                strokeWidth={baseW}
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </g>
      )}

      {/* Mountain Ridges & Elevation Peaks */}
      {layers.mountains && (
        <g pointerEvents="none">
          {precomputed.ridgePaths.map((r) => {
            if (approxK < r.minZoom) return null;
            return (
              <g key={r.id} opacity={0.75}>
                <path
                  d={r.hachureD}
                  stroke={isDark ? '#9A8871' : '#4E4234'}
                  strokeWidth="0.7"
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
                <path
                  d={r.spineD}
                  fill="none"
                  stroke={isDark ? '#B5A28B' : '#3B3025'}
                  strokeWidth={r.widthClass === 'major' ? 1.3 : 0.9}
                  strokeLinecap="round"
                  vectorEffect="non-scaling-stroke"
                />
              </g>
            );
          })}

          {precomputed.peakPoints.map((pk) => {
            if (approxK < pk.minZoom) return null;
            const sz = 4.2 * invK;
            return (
              <g key={pk.id} transform={`translate(${pk.px}, ${pk.py})`}>
                <polygon
                  points={`0,${-sz} ${sz * 0.85},${sz * 0.65} ${-sz * 0.85},${sz * 0.65}`}
                  fill={isDark ? '#ECE9E0' : '#2B231A'}
                  stroke={isDark ? '#141917' : '#FCFBF7'}
                  strokeWidth={0.7 * invK}
                />
              </g>
            );
          })}
        </g>
      )}

      {/* Province Borders */}
      {layers.borders && (
        <g pointerEvents="none">
          {precomputed.provincePaths.map((p) => {
            const isSelected = selectedProvinceId === p.props.id;
            return (
              <path
                key={`prov-border-${p.props.id}`}
                d={p.d}
                fill="none"
                stroke={isSelected ? (isDark ? '#ECE9E0' : '#1C2321') : (isDark ? '#0D1210' : '#2C322E')}
                strokeWidth={isSelected ? 2.2 : 0.95}
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            );
          })}
        </g>
      )}

      {/* Collision-Free Progressive Labels */}
      {layers.labels && (() => {
        const placed: [number, number, number, number][] = [];
        const tryPlace = (cx: number, cy: number, textLen: number, fontSz: number, hasSubline = false): boolean => {
          const w = Math.max(textLen * fontSz * 0.58, hasSubline ? 72 * invK : 0) + 6 * invK;
          const h = (hasSubline ? fontSz * 2.15 : fontSz * 1.2) + 4 * invK;
          const x1 = cx - w / 2;
          const y1 = cy - h / 2;
          const x2 = cx + w / 2;
          const y2 = cy + h / 2;
          for (let i = 0; i < placed.length; i++) {
            const b = placed[i];
            if (!(b[2] < x1 || b[0] > x2 || b[3] < y1 || b[1] > y2)) {
              return false;
            }
          }
          placed.push([x1, y1, x2, y2]);
          return true;
        };

        // 1. District Labels (sorted by selected first, then parent province, then polygon size)
        const districtLabelNodes: React.ReactNode[] = [];
        if (showDistrictLayer) {
          const sortedDistricts = [...visibleDistricts].sort((a, b) => {
            if (a.props.id === selectedDistrictId) return -1;
            if (b.props.id === selectedDistrictId) return 1;
            const aIn = a.props.provinceId === selectedProvinceId ? 1 : 0;
            const bIn = b.props.provinceId === selectedProvinceId ? 1 : 0;
            if (aIn !== bIn) return bIn - aIn;
            const aArea = (a.maxX - a.minX) * (a.maxY - a.minY);
            const bArea = (b.maxX - b.minX) * (b.maxY - b.minY);
            return bArea - aArea;
          });

          for (const d of sortedDistricts) {
            const isInSel = d.props.provinceId === selectedProvinceId;
            if (lod < 3 && !(isInSel && lod >= 2)) continue;
            const isSelDist = selectedDistrictId === d.props.id;
            const screenW = (d.maxX - d.minX) * approxK;
            if (!isSelDist && screenW < 24) continue;

            const analysis = dataset.districtAnalysis.get(d.props.id);
            const fontSz = (isSelDist ? 16 : 13.8) * invK;
            const showGhi = Boolean(analysis && lod >= 4 && (isSelDist || screenW >= 72));

            if (!tryPlace(d.cx, showGhi ? d.cy + 4.5 * invK : d.cy, d.props.name.length, fontSz, showGhi)) {
              continue;
            }

            districtLabelNodes.push(
              <g key={`dlbl-${d.props.id}`} transform={`translate(${d.cx}, ${d.cy})`}>
                <text
                  x={0}
                  y={0}
                  textAnchor="middle"
                  dominantBaseline="central"
                  fontSize={fontSz}
                  fontWeight={isSelDist ? 700 : 600}
                  fill={isDark ? '#F3F0E6' : '#141A18'}
                  stroke={isDark ? '#141917' : '#FCFBF7'}
                  strokeWidth={3.0 * invK}
                  paintOrder="stroke"
                >
                  {d.props.name}
                </text>
                {showGhi && analysis && (
                  <text
                    x={0}
                    y={13.5 * invK}
                    textAnchor="middle"
                    fontSize={11 * invK}
                    fontFamily="var(--font-mono)"
                    fontWeight={500}
                    fill={isDark ? '#D5DDD8' : '#26302C'}
                    stroke={isDark ? '#141917' : '#FCFBF7'}
                    strokeWidth={2.4 * invK}
                    paintOrder="stroke"
                  >
                    {`${analysis.ghi} kWh/m²`}
                  </text>
                )}
              </g>
            );
          }
        }

        // 2. Province Labels (lod < 3)
        const provinceLabelNodes: React.ReactNode[] = [];
        if (lod < 3) {
          const sortedProvs = [...precomputed.provincePaths].sort((a, b) => {
            if (a.props.id === selectedProvinceId) return -1;
            if (b.props.id === selectedProvinceId) return 1;
            const aHub = OVERVIEW_PROVINCE_IDS.has(a.props.id) ? 1 : 0;
            const bHub = OVERVIEW_PROVINCE_IDS.has(b.props.id) ? 1 : 0;
            return bHub - aHub;
          });

          for (const p of sortedProvs) {
            const isSelected = selectedProvinceId === p.props.id;
            if (isSelected && showDistrictLayer && lod >= 2) continue;
            if (lod === 0 && !OVERVIEW_PROVINCE_IDS.has(p.props.id) && !isSelected) continue;
            const displayName =
              p.props.id === 'NCY'
                ? lang === 'tr'
                  ? 'Kuzey Kıbrıs'
                  : 'Northern Cyprus'
                : p.props.name;
            const fontSz = (isSelected ? 16.5 : 14) * invK;
            if (!tryPlace(p.cx, p.cy, displayName.length, fontSz, false) && !isSelected) continue;

            provinceLabelNodes.push(
              <text
                key={`plbl-${p.props.id}`}
                x={p.cx}
                y={p.cy}
                textAnchor="middle"
                dominantBaseline="central"
                fontSize={fontSz}
                fontWeight={isSelected ? 700 : 600}
                fill={isDark ? '#F3F0E6' : '#161C1A'}
                stroke={isDark ? '#141917' : '#FCFBF7'}
                strokeWidth={2.8 * invK}
                paintOrder="stroke"
              >
                {displayName}
              </text>
            );
          }
        }

        // 3. Peak Labels (when mountains visible and lod >= 1)
        const peakLabelNodes: React.ReactNode[] = [];
        if (layers.mountains && lod >= 1) {
          for (const pk of precomputed.peakPoints) {
            if (approxK < pk.minZoom) continue;
            const lbl = `${lang === 'tr' ? pk.nameTr : pk.nameEn} (${pk.elevation}m)`;
            const fontSz = 11.8 * invK;
            const ly = pk.py - 7.5 * invK;
            if (!tryPlace(pk.px, ly, lbl.length, fontSz, false)) continue;
            peakLabelNodes.push(
              <text
                key={`pklbl-${pk.id}`}
                x={pk.px}
                y={ly}
                textAnchor="middle"
                fontSize={fontSz}
                fontWeight={600}
                fill={isDark ? '#E4D8C5' : '#2B231A'}
                stroke={isDark ? '#141917' : '#FCFBF7'}
                strokeWidth={2.5 * invK}
                paintOrder="stroke"
              >
                {lbl}
              </text>
            );
          }
        }

        // 4. Lake & River Labels
        const waterLabelNodes: React.ReactNode[] = [];
        if (layers.rivers && lod >= 1) {
          for (const lk of precomputed.lakePaths) {
            const label = localizeLakeName(lk.name, lang);
            if (!label || !lk.cx) continue;
            const fontSz = 11.8 * invK;
            if (!tryPlace(lk.cx, lk.cy, label.length, fontSz, false)) continue;
            waterLabelNodes.push(
              <text
                key={`lbl-${lk.id}`}
                x={lk.cx}
                y={lk.cy}
                textAnchor="middle"
                fontSize={fontSz}
                fontStyle="italic"
                fill={isDark ? '#88CBE7' : '#1B4D66'}
                stroke={isDark ? '#102029' : '#E9F2F5'}
                strokeWidth={2.4 * invK}
                paintOrder="stroke"
              >
                {label}
              </text>
            );
          }
        }
        if (layers.rivers && lod >= 2) {
          for (const rv of precomputed.riverPaths) {
            if (!(rv.isSupplemental || (rv.name && rv.scalerank <= 4))) continue;
            const label = rv.isSupplemental
              ? lang === 'tr'
                ? rv.nameTr
                : rv.nameEn
              : localizeRiverName(rv.name, lang);
            if (!label) continue;
            const fontSz = 11.5 * invK;
            const ly = rv.my - 5.5 * invK;
            if (!tryPlace(rv.mx, ly, label.length, fontSz, false)) continue;
            waterLabelNodes.push(
              <text
                key={`rlbl-${rv.id}`}
                x={rv.mx}
                y={ly}
                textAnchor="middle"
                fontSize={fontSz}
                fontStyle="italic"
                fill={isDark ? '#85C4E0' : '#1D5573'}
                stroke={isDark ? '#141917' : '#FCFBF7'}
                strokeWidth={2.4 * invK}
                paintOrder="stroke"
              >
                {label}
              </text>
            );
          }
        }

        // 5. Vegetation Biome Labels
        const vegLabelNodes: React.ReactNode[] = [];
        if (layers.vegetation && lod >= 2 && lod < 4) {
          for (const vz of precomputed.vegetationPaths) {
            const lbl = lang === 'tr' ? vz.labelTr : vz.labelEn;
            const fontSz = 11.8 * invK;
            if (!tryPlace(vz.cx, vz.cy, lbl.length, fontSz, false)) continue;
            vegLabelNodes.push(
              <text
                key={`vlbl-${vz.id}`}
                x={vz.cx}
                y={vz.cy}
                textAnchor="middle"
                fontSize={fontSz}
                fontWeight={500}
                fill={isDark ? '#A5D4B6' : '#264231'}
                stroke={isDark ? '#141917' : '#FCFBF7'}
                strokeWidth={2.4 * invK}
                paintOrder="stroke"
                opacity={0.88}
              >
                {lbl}
              </text>
            );
          }
        }

        return (
          <g pointerEvents="none">
            {vegLabelNodes}
            {waterLabelNodes}
            {peakLabelNodes}
            {provinceLabelNodes}
            {districtLabelNodes}
          </g>
        );
      })()}
    </>
  );
});
