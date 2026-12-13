import { useMemo, useState } from 'react';
import { ArrowLeft, Check, Layers, Plus, Search, X } from 'lucide-react';
import type { Lang, TranslationDict } from '../i18n/translations';
import type { AtlasDataset } from '../data/useGeoData';
import {
  formatBiomeLabel,
  getActivePayback,
  getActiveScore,
  getActiveVerdict,
  getVerdictBadgeStyle,
  type InstallScale,
  type SlopeClass,
  type SolarAnalysisResult,
  type VerdictKey,
} from '../data/solarEngine';
import type { MapColorMode, MapLayerToggles } from './TurkeySolarMap';

interface AnalysisSidebarProps {
  dataset: AtlasDataset;
  t: TranslationDict;
  lang: Lang;
  scale: InstallScale;
  onChangeScale: (s: InstallScale) => void;
  mapMode: MapColorMode;
  onChangeMapMode: (m: MapColorMode) => void;
  layers: MapLayerToggles;
  onToggleLayer: (k: keyof MapLayerToggles) => void;
  selectedProvinceId: string | null;
  selectedDistrictId: string | null;
  onSelectProvince: (id: string) => void;
  onSelectDistrict: (districtId: string, provinceId: string) => void;
  onResetSelection: () => void;
  compareIds: string[];
  onToggleCompare: (id: string) => void;
  onOpenMethodology: () => void;
}

function verdictText(v: VerdictKey, t: TranslationDict): string {
  switch (v) {
    case 'optimal': return t.verdictOptimal;
    case 'suitable': return t.verdictSuitable;
    case 'moderate': return t.verdictModerate;
    case 'marginal': return t.verdictMarginal;
    case 'unsuitable': return t.verdictUnsuitable;
  }
}

function slopeText(s: SlopeClass, t: TranslationDict): string {
  switch (s) {
    case 'flat': return t.slopeFlat;
    case 'gentle': return t.slopeGentle;
    case 'hilly': return t.slopeHilly;
    case 'steep': return t.slopeSteep;
  }
}

function normSearch(s: string): string {
  return s
    .toLocaleLowerCase('tr-TR')
    .replace(/ğ/g, 'g')
    .replace(/ü/g, 'u')
    .replace(/ş/g, 's')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ç/g, 'c');
}

export function AnalysisSidebar({
  dataset,
  t,
  lang,
  scale,
  onChangeScale,
  mapMode,
  onChangeMapMode,
  layers,
  onToggleLayer,
  selectedProvinceId,
  selectedDistrictId,
  onSelectProvince,
  onSelectDistrict,
  onResetSelection,
  compareIds,
  onToggleCompare,
  onOpenMethodology,
}: AnalysisSidebarProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [layersOpen, setLayersOpen] = useState(false);
  const [districtSort, setDistrictSort] = useState<'score' | 'ghi' | 'name'>('score');

  const activeItem: SolarAnalysisResult | null = useMemo(() => {
    if (selectedDistrictId) {
      return dataset.districtAnalysis.get(selectedDistrictId) || null;
    }
    if (selectedProvinceId) {
      return dataset.provinceAnalysis.get(selectedProvinceId) || null;
    }
    return null;
  }, [dataset, selectedDistrictId, selectedProvinceId]);

  const searchResults = useMemo(() => {
    const q = normSearch(searchQuery.trim());
    if (q.length < 2) return [];
    const matches: SolarAnalysisResult[] = [];
    for (const item of dataset.allAnalyses) {
      const displayName = item.name === 'Kuzey Kıbrıs' ? t.northernCyprus : item.name;
      const provName = item.provinceName === 'Kuzey Kıbrıs' ? t.northernCyprus : item.provinceName;
      if (normSearch(displayName).includes(q) || normSearch(provName).includes(q)) {
        matches.push(item);
      }
      if (matches.length >= 24) break;
    }
    return matches.sort((a, b) => Number(a.isDistrict) - Number(b.isDistrict));
  }, [searchQuery, dataset.allAnalyses, t.northernCyprus]);

  // Districts for the currently selected province
  const childDistricts = useMemo(() => {
    if (!selectedProvinceId) return [];
    const feats = dataset.districtsByProvince.get(selectedProvinceId) || [];
    const items = feats
      .map((f) => dataset.districtAnalysis.get(f.properties.id))
      .filter((x): x is SolarAnalysisResult => Boolean(x));

    return [...items].sort((a, b) => {
      if (districtSort === 'score') return getActiveScore(b, scale) - getActiveScore(a, scale);
      if (districtSort === 'ghi') return b.ghi - a.ghi;
      return a.name.localeCompare(b.name, 'tr-TR');
    });
  }, [selectedProvinceId, dataset, districtSort, scale]);

  // Curated national highlights when no province is selected
  const nationalHighlights = useMemo(() => {
    const provs = Array.from(dataset.provinceAnalysis.values());
    const topProvs = [...provs]
      .sort((a, b) => getActiveScore(b, scale) - getActiveScore(a, scale))
      .slice(0, 6);
    const lowProvs = [...provs]
      .sort((a, b) => getActiveScore(a, scale) - getActiveScore(b, scale))
      .slice(0, 3);
    return { topProvs, lowProvs };
  }, [dataset.provinceAnalysis, scale]);

  const activeLayerOptions: { id: MapColorMode; label: string }[] = [
    { id: 'feasibility', label: t.modeFeasibility },
    { id: 'irradiance', label: t.modeIrradiance },
    { id: 'payback', label: t.modePayback },
    { id: 'topography', label: t.modeTopography },
  ];

  const layerTogglesList: { key: keyof MapLayerToggles; label: string }[] = [
    { key: 'borders', label: t.layerBorders },
    { key: 'districts', label: t.layerDistricts },
    { key: 'rivers', label: t.layerRivers },
    { key: 'mountains', label: t.layerMountains },
    { key: 'vegetation', label: t.layerVegetation },
    { key: 'labels', label: t.layerLabels },
  ];

  return (
    <aside className="w-full lg:w-[400px] xl:w-[420px] shrink-0 bg-[#FCFBF7] dark:bg-[#181F1D] border-t lg:border-t-0 lg:border-l border-[#D8D0C1] dark:border-[#2E3834] flex flex-col h-full overflow-hidden">
      {/* Control Header: Search + Scale + Map Mode + Layers */}
      <div className="p-4 border-b border-[#D8D0C1] dark:border-[#2E3834] space-y-3 shrink-0">
        {/* Search Input */}
        <div className="relative">
          <Search className="w-4 h-4 text-[#767E79] dark:text-[#8E9893] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={t.searchPlaceholder}
            className="w-full pl-9 pr-8 py-2 text-sm bg-[#F5F1E8] dark:bg-[#111615] border border-[#D8D0C1] dark:border-[#2E3834] rounded text-[#1C2321] dark:text-[#ECE9E0] placeholder:text-[#767E79] dark:placeholder:text-[#7B8580] focus:outline-none focus:border-[#1B6B45] dark:focus:border-[#4CD38A]"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#767E79] dark:text-[#8E9893] hover:text-[#1C2321] dark:hover:text-[#ECE9E0] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}

          {/* Search Results Dropdown */}
          {searchQuery.trim().length >= 2 && (
            <div className="absolute left-0 right-0 top-full mt-1 bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded shadow-lg max-h-64 overflow-y-auto z-40 divide-y divide-[#EBE5D8] dark:divide-[#26302C]">
              {searchResults.length === 0 ? (
                <div className="px-3 py-3 text-xs text-[#767E79] dark:text-[#8E9893]">{t.searchNoResults}</div>
              ) : (
                searchResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (item.isDistrict) {
                        onSelectDistrict(item.id, item.provinceId);
                      } else {
                        onSelectProvince(item.provinceId);
                      }
                      setSearchQuery('');
                    }}
                    className="w-full px-3 py-2 text-left flex items-center justify-between gap-2 hover:bg-[#F5F1E8] dark:hover:bg-[#222B28] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#1C2321] dark:text-[#ECE9E0] truncate">
                        {item.name === 'Kuzey Kıbrıs' ? t.northernCyprus : item.name}
                      </div>
                      <div className="text-[11px] text-[#767E79] dark:text-[#8E9893] truncate">
                        {item.isDistrict
                          ? `${
                              item.provinceName === 'Kuzey Kıbrıs'
                                ? t.northernCyprus
                                : item.provinceName
                            } · ${t.districtAnalysis}`
                          : t.provinceSummary}
                      </div>
                    </div>
                    <span className="font-mono-tabular text-xs font-semibold text-[#1B6B45] dark:text-[#4CD38A] shrink-0">
                      {getActiveScore(item, scale)}/100
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
        </div>

        {/* Installation Scale Segmented Switch */}
        <div>
          <div className="text-[11px] font-medium text-[#59635E] dark:text-[#9CA5A0] mb-1.5">
            {t.installationScale}
          </div>
          <div className="grid grid-cols-2 gap-1 p-1 bg-[#EBE5D8] dark:bg-[#111615] rounded">
            <button
              type="button"
              onClick={() => onChangeScale('utility')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                scale === 'utility'
                  ? 'bg-[#FCFBF7] dark:bg-[#222B28] text-[#1C2321] dark:text-[#ECE9E0] shadow-xs font-semibold'
                  : 'text-[#59635E] dark:text-[#9CA5A0] hover:text-[#1C2321] dark:hover:text-[#ECE9E0]'
              }`}
            >
              {t.scaleUtility}
            </button>
            <button
              type="button"
              onClick={() => onChangeScale('rooftop')}
              className={`px-2.5 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                scale === 'rooftop'
                  ? 'bg-[#FCFBF7] dark:bg-[#222B28] text-[#1C2321] dark:text-[#ECE9E0] shadow-xs font-semibold'
                  : 'text-[#59635E] dark:text-[#9CA5A0] hover:text-[#1C2321] dark:hover:text-[#ECE9E0]'
              }`}
            >
              {t.scaleRooftop}
            </button>
          </div>
        </div>

        {/* Map Color Layer Mode + Physical Layers Drawer Toggle */}
        <div className="flex items-center justify-between gap-2">
          <div className="flex flex-wrap gap-1">
            {activeLayerOptions.map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onChangeMapMode(opt.id)}
                className={`px-2.5 py-1 text-[11px] font-medium rounded border transition-colors whitespace-nowrap cursor-pointer ${
                  mapMode === opt.id
                    ? 'bg-[#1C2321] dark:bg-[#ECE9E0] text-[#FCFBF7] dark:text-[#111615] border-[#1C2321] dark:border-[#ECE9E0]'
                    : 'bg-[#F5F1E8] dark:bg-[#111615] text-[#4C5652] dark:text-[#A9B2AD] border-[#D8D0C1] dark:border-[#2E3834] hover:text-[#1C2321] dark:hover:text-[#ECE9E0]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setLayersOpen((v) => !v)}
            aria-expanded={layersOpen}
            title={t.terrainLayers}
            className={`px-2.5 py-1 text-[11px] font-medium rounded border inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              layersOpen
                ? 'bg-[#EBE5D8] dark:bg-[#222B28] text-[#1C2321] dark:text-[#ECE9E0] border-[#B5AA96] dark:border-[#4A5751]'
                : 'bg-[#FCFBF7] dark:bg-[#111615] text-[#4C5652] dark:text-[#A9B2AD] border-[#D8D0C1] dark:border-[#2E3834] hover:bg-[#F5F1E8] dark:hover:bg-[#222B28]'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>{lang === 'tr' ? 'Katman' : 'Layers'}</span>
          </button>
        </div>

        {layersOpen && (
          <div className="pt-2 border-t border-[#EBE5D8] dark:border-[#26302C] grid grid-cols-2 gap-x-3 gap-y-1.5">
            {layerTogglesList.map((lt) => (
              <label
                key={lt.key}
                className="flex items-center gap-2 text-xs text-[#353D39] dark:text-[#CBD3CE] cursor-pointer select-none py-0.5"
              >
                <input
                  type="checkbox"
                  checked={layers[lt.key]}
                  onChange={() => onToggleLayer(lt.key)}
                  className="accent-[#1B6B45] rounded-xs w-3.5 h-3.5 cursor-pointer"
                />
                <span className="truncate">{lt.label}</span>
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Scrollable Analytical Body */}
      <div className="flex-1 overflow-y-auto p-4 space-y-5">
        {!activeItem ? (
          /* Country / National Overview State */
          <div className="space-y-5">
            <div>
              <div className="text-xs text-[#767E79] dark:text-[#8E9893] mb-1">
                {t.provincesCountLabel} · {t.districtsCountLabel}
              </div>
              <h2 className="font-display text-xl font-semibold text-[#1C2321] dark:text-[#ECE9E0] leading-snug">
                {t.selectPromptTitle}
              </h2>
              <p className="mt-2 text-sm text-[#4C5652] dark:text-[#A9B2AD] leading-relaxed">
                {t.selectPromptBody}
              </p>
            </div>

            <div className="border-t border-[#EBE5D8] dark:border-[#26302C] pt-4">
              <h3 className="text-xs font-semibold text-[#1C2321] dark:text-[#ECE9E0] mb-2.5">
                {lang === 'tr'
                  ? 'En Verimli Güneş Bölgeleri (İl Bazında)'
                  : 'Highest Suitability Solar Provinces'}
              </h3>
              <div className="divide-y divide-[#EBE5D8] dark:divide-[#26302C] border border-[#D8D0C1] dark:border-[#2E3834] rounded bg-[#F5F1E8]/55 dark:bg-[#111615]/70">
                {nationalHighlights.topProvs.map((prov, idx) => (
                  <button
                    key={prov.id}
                    type="button"
                    onClick={() => onSelectProvince(prov.provinceId)}
                    className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-[#EBE5D8]/70 dark:hover:bg-[#222B28] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#1C2321] dark:text-[#ECE9E0] truncate">
                        <span className="font-mono-tabular text-xs text-[#767E79] dark:text-[#8E9893] mr-2">
                          {String(idx + 1).padStart(2, '0')}.
                        </span>
                        {prov.name === 'Kuzey Kıbrıs' ? t.northernCyprus : prov.name}
                      </div>
                      <div className="text-[11px] text-[#767E79] dark:text-[#8E9893] pl-6">
                        {prov.ghi} kWh/m² · {getActivePayback(prov, scale)} {t.unitYears}
                      </div>
                    </div>
                    <span className="font-mono-tabular text-xs font-semibold text-[#1B6B45] dark:text-[#4CD38A] shrink-0">
                      {getActiveScore(prov, scale)}/100
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="border-t border-[#EBE5D8] dark:border-[#26302C] pt-4">
              <h3 className="text-xs font-semibold text-[#1C2321] dark:text-[#ECE9E0] mb-2.5">
                {lang === 'tr'
                  ? 'Düşük Arazi Uygunluğu (Bulutluluk ve Eğim Kısıtlı)'
                  : 'Low Utility Viability (Cloud & Slope Constrained)'}
              </h3>
              <div className="divide-y divide-[#EBE5D8] dark:divide-[#26302C] border border-[#D8D0C1] dark:border-[#2E3834] rounded bg-[#F5F1E8]/40 dark:bg-[#111615]/55">
                {nationalHighlights.lowProvs.map((prov) => (
                  <button
                    key={prov.id}
                    type="button"
                    onClick={() => onSelectProvince(prov.provinceId)}
                    className="w-full px-3 py-2 flex items-center justify-between text-left hover:bg-[#EBE5D8]/70 dark:hover:bg-[#222B28] transition-colors cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[#1C2321] dark:text-[#ECE9E0] truncate">
                        {prov.name}
                      </div>
                      <div className="text-[11px] text-[#767E79] dark:text-[#8E9893]">
                        {prov.ghi} kWh/m² · {prov.slopeDeg}° {lang === 'tr' ? 'eğim' : 'slope'}
                      </div>
                    </div>
                    <span className="font-mono-tabular text-xs font-semibold text-[#982727] dark:text-red-400 shrink-0">
                      {getActiveScore(prov, scale)}/100
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <p className="text-[11px] text-[#767E79] dark:text-[#8E9893] leading-relaxed border-t border-[#EBE5D8] dark:border-[#26302C] pt-3">
              {t.europeRoadmapNote}
            </p>
          </div>
        ) : (
          /* Selected Province or District Detailed Analysis */
          <div className="space-y-5">
            {/* Breadcrumb Navigation */}
            <div className="flex items-center justify-between gap-2">
              <button
                type="button"
                onClick={() => {
                  if (activeItem.isDistrict) {
                    onSelectProvince(activeItem.provinceId);
                  } else {
                    onResetSelection();
                  }
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[#4C5652] dark:text-[#A9B2AD] hover:text-[#1C2321] dark:hover:text-[#ECE9E0] cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>{activeItem.isDistrict ? t.backToProvince : t.backToCountry}</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleCompare(activeItem.id)}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded border transition-colors cursor-pointer whitespace-nowrap ${
                  compareIds.includes(activeItem.id)
                    ? 'bg-[#1C2321] dark:bg-[#ECE9E0] text-[#FCFBF7] dark:text-[#111615] border-[#1C2321] dark:border-[#ECE9E0]'
                    : 'bg-[#F5F1E8] dark:bg-[#111615] text-[#1C2321] dark:text-[#ECE9E0] border-[#D8D0C1] dark:border-[#2E3834] hover:bg-[#EBE5D8] dark:hover:bg-[#222B28]'
                }`}
              >
                {compareIds.includes(activeItem.id) ? (
                  <>
                    <Check className="w-3.5 h-3.5" />
                    <span>{t.compareRemove}</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.compareAdd}</span>
                  </>
                )}
              </button>
            </div>

            {/* Title & Unboxed Geographic Metadata */}
            <div>
              <div className="text-xs text-[#767E79] dark:text-[#8E9893] flex flex-wrap items-center gap-1.5 mb-1">
                <span>
                  {activeItem.isDistrict
                    ? activeItem.provinceName === 'Kuzey Kıbrıs'
                      ? t.northernCyprus
                      : activeItem.provinceName
                    : activeItem.isNorthernCyprus
                    ? t.northernCyprus
                    : t.provinceSummary}
                </span>
                <span aria-hidden="true">·</span>
                <span>{lang === 'tr' ? activeItem.regionNameTr : activeItem.regionNameEn}</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {activeItem.lat.toFixed(2)}°N, {activeItem.lon.toFixed(2)}°E
                </span>
              </div>
              <h2 className="font-display text-2xl font-semibold text-[#1C2321] dark:text-[#ECE9E0] leading-tight">
                {activeItem.name === 'Kuzey Kıbrıs' ? t.northernCyprus : activeItem.name}
              </h2>
            </div>

            {/* Feasibility Verdict Row */}
            {(() => {
              const verdict = getActiveVerdict(activeItem, scale);
              const score = getActiveScore(activeItem, scale);
              const vStyle = getVerdictBadgeStyle(verdict);
              return (
                <div className={`px-3.5 py-3 rounded border ${vStyle.bg} flex items-center justify-between gap-3`}>
                  <div>
                    <div className="text-[11px] text-[#59635E] dark:text-[#A9B2AD]">
                      {scale === 'utility' ? t.scaleUtility : t.scaleRooftop}
                    </div>
                    <div className={`text-base font-semibold ${vStyle.text} flex items-center gap-2 mt-0.5`}>
                      <span
                        className="w-2.5 h-2.5 rounded-xs shrink-0"
                        style={{ backgroundColor: vStyle.dot }}
                        aria-hidden="true"
                      />
                      <span>{verdictText(verdict, t)}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-[11px] text-[#59635E] dark:text-[#A9B2AD]">{t.metricScore}</div>
                    <div className="font-mono-tabular text-xl font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
                      {score}
                      <span className="text-xs font-normal text-[#767E79] dark:text-[#8E9893]">/100</span>
                    </div>
                  </div>
                </div>
              );
            })()}

            {/* 6-Cell Precision Solar & Topographic Metrics */}
            <div className="grid grid-cols-2 border border-[#D8D0C1] dark:border-[#2E3834] rounded divide-x divide-y divide-[#D8D0C1] dark:divide-[#2E3834] bg-[#F5F1E8]/50 dark:bg-[#111615]/60">
              <div className="p-3">
                <div className="text-[11px] text-[#767E79] dark:text-[#8E9893]">{t.metricGhi}</div>
                <div className="font-mono-tabular text-base font-semibold text-[#1C2321] dark:text-[#ECE9E0] mt-0.5">
                  {activeItem.ghi.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US')}{' '}
                  <span className="text-[11px] font-normal text-[#59635E] dark:text-[#8E9893]">kWh/m²</span>
                </div>
              </div>
              <div className="p-3">
                <div className="text-[11px] text-[#767E79] dark:text-[#8E9893]">{t.metricPvout}</div>
                <div className="font-mono-tabular text-base font-semibold text-[#1C2321] dark:text-[#ECE9E0] mt-0.5">
                  {activeItem.pvout.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US')}{' '}
                  <span className="text-[11px] font-normal text-[#59635E] dark:text-[#8E9893]">kWh/kWp</span>
                </div>
              </div>
              <div className="p-3">
                <div className="text-[11px] text-[#767E79] dark:text-[#8E9893]">{t.metricPayback}</div>
                <div className="font-mono-tabular text-base font-semibold text-[#1C2321] dark:text-[#ECE9E0] mt-0.5">
                  {getActivePayback(activeItem, scale)}{' '}
                  <span className="text-[11px] font-normal text-[#59635E] dark:text-[#8E9893]">{t.unitYears}</span>
                </div>
              </div>
              <div className="p-3">
                <div className="text-[11px] text-[#767E79] dark:text-[#8E9893]">{t.metricGeneration}</div>
                <div className="font-mono-tabular text-base font-semibold text-[#1C2321] dark:text-[#ECE9E0] mt-0.5">
                  {scale === 'utility'
                    ? `${activeItem.annualMwh1Mw.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US')} MWh`
                    : `${activeItem.annualKwh10Kw.toLocaleString(lang === 'tr' ? 'tr-TR' : 'en-US')} kWh`}
                </div>
              </div>
              <div className="p-3">
                <div className="text-[11px] text-[#767E79] dark:text-[#8E9893]">{t.metricElevation}</div>
                <div className="font-mono-tabular text-sm font-semibold text-[#1C2321] dark:text-[#ECE9E0] mt-0.5">
                  {activeItem.elevation} {t.unitMeters} · {activeItem.slopeDeg}°
                </div>
              </div>
              <div className="p-3">
                <div className="text-[11px] text-[#767E79] dark:text-[#8E9893]">{t.metricCapacityFactor}</div>
                <div className="font-mono-tabular text-sm font-semibold text-[#1C2321] dark:text-[#ECE9E0] mt-0.5">
                  %{activeItem.capacityFactor} · {activeItem.sunshineHours}{' '}
                  <span className="text-[10px] font-normal text-[#59635E] dark:text-[#8E9893]">sa</span>
                </div>
              </div>
            </div>

            {/* Terrain & Vegetation Context */}
            <div className="border-t border-[#EBE5D8] dark:border-[#26302C] pt-3.5 space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-[#767E79] dark:text-[#8E9893]">{t.metricBiome}:</span>
                <span className="font-medium text-[#1C2321] dark:text-[#ECE9E0] text-right">
                  {formatBiomeLabel(activeItem.biome, lang)}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-[#767E79] dark:text-[#8E9893]">{t.metricSlope}:</span>
                <span className="font-medium text-[#1C2321] dark:text-[#ECE9E0] text-right">
                  {slopeText(activeItem.slopeClass, t)}
                </span>
              </div>
            </div>

            {/* Score Calculation Breakdown */}
            <div className="border-t border-[#EBE5D8] dark:border-[#26302C] pt-3.5 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-xs font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
                  {lang === 'tr' ? 'Puan Hesaplama Dökümü' : 'Score Calculation Breakdown'}
                </h3>
                <button
                  type="button"
                  onClick={onOpenMethodology}
                  className="text-[11px] font-medium text-[#1B6B45] dark:text-[#4CD38A] hover:underline cursor-pointer"
                >
                  {lang === 'tr' ? 'Tam Metodoloji →' : 'Full Formula →'}
                </button>
              </div>
              <div className="bg-[#F5F1E8]/60 dark:bg-[#111615]/65 border border-[#D8D0C1] dark:border-[#2E3834] rounded px-3 py-2.5 space-y-1.5 text-xs">
                <div className="flex justify-between gap-2">
                  <span className="text-[#4C5652] dark:text-[#A9B2AD]">
                    {lang === 'tr'
                      ? `Güneş Işınım Tabanı (${activeItem.ghi} kWh/m²)`
                      : `Irradiance Base (${activeItem.ghi} kWh/m²)`}
                  </span>
                  <span className="font-mono-tabular font-semibold text-[#1B6B45] dark:text-[#4CD38A]">
                    +{scale === 'utility' ? activeItem.irrBaseUtility : activeItem.irrBaseRooftop}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#4C5652] dark:text-[#A9B2AD]">
                    {lang === 'tr'
                      ? `Arazi Eğim Kesintisi (${activeItem.slopeDeg}°)`
                      : `Terrain Slope Deduction (${activeItem.slopeDeg}°)`}
                  </span>
                  <span className="font-mono-tabular font-medium text-[#982727] dark:text-red-400">
                    −{scale === 'utility' ? activeItem.slopeDeductionUtility : activeItem.slopeDeductionRooftop}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[#4C5652] dark:text-[#A9B2AD]">
                    {lang === 'tr'
                      ? 'Bitki Örtüsü ve Arazi Kullanımı'
                      : 'Vegetation & Land Cover'}
                  </span>
                  <span className="font-mono-tabular font-medium text-[#982727] dark:text-red-400">
                    −{scale === 'utility' ? activeItem.biomeDeductionUtility : '0.0'}
                  </span>
                </div>
                <div className="border-t border-[#D8D0C1] dark:border-[#2E3834] pt-1.5 flex justify-between gap-2 font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
                  <span>{lang === 'tr' ? 'Net Uygunluk Puanı' : 'Net Feasibility Score'}</span>
                  <span className="font-mono-tabular">
                    {getActiveScore(activeItem, scale)} / 100
                  </span>
                </div>
              </div>
              <div className="text-[11px] text-[#767E79] dark:text-[#8E9893] leading-snug">
                {lang === 'tr'
                  ? 'Eşikler: 82–100 Çok Uygun · 66–81 Mantıklı · 50–65 Koşullu · 34–49 Sınırlı · 0–33 Düşük Verim'
                  : 'Thresholds: 82–100 Highly Suitable · 66–81 Feasible · 50–65 Conditional · 34–49 Marginal · 0–33 Low Viability'}
              </div>
            </div>

            {/* Analytical Rationale (Advantages & Constraints) */}
            <div className="border-t border-[#EBE5D8] dark:border-[#26302C] pt-3.5 space-y-3">
              <h3 className="text-xs font-semibold text-[#1C2321] dark:text-[#ECE9E0]">{t.whyThisVerdict}</h3>
              {(lang === 'tr' ? activeItem.advantagesTr : activeItem.advantagesEn).length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-medium text-[#1B6B45] dark:text-[#4CD38A]">{t.advantagesTitle}</div>
                  <ul className="space-y-1 text-xs text-[#353D39] dark:text-[#CBD3CE] leading-relaxed list-disc pl-4">
                    {(lang === 'tr' ? activeItem.advantagesTr : activeItem.advantagesEn).map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
              {(lang === 'tr' ? activeItem.constraintsTr : activeItem.constraintsEn).length > 0 && (
                <div className="space-y-1.5">
                  <div className="text-[11px] font-medium text-[#982727] dark:text-red-400">{t.constraintsTitle}</div>
                  <ul className="space-y-1 text-xs text-[#353D39] dark:text-[#CBD3CE] leading-relaxed list-disc pl-4">
                    {(lang === 'tr' ? activeItem.constraintsTr : activeItem.constraintsEn).map((line, i) => (
                      <li key={i}>{line}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Districts List inside the Active Province */}
            {childDistricts.length > 0 && (
              <div className="border-t border-[#EBE5D8] dark:border-[#26302C] pt-4">
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <h3 className="text-xs font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
                    {t.districtsInProvince} ({childDistricts.length})
                  </h3>
                  <div className="flex items-center gap-1 text-[11px]">
                    <button
                      type="button"
                      onClick={() => setDistrictSort('score')}
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        districtSort === 'score'
                          ? 'bg-[#1C2321] dark:bg-[#ECE9E0] text-[#FCFBF7] dark:text-[#111615]'
                          : 'text-[#59635E] dark:text-[#9CA5A0] hover:bg-[#EBE5D8] dark:hover:bg-[#222B28]'
                      }`}
                    >
                      {t.sortByScore}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDistrictSort('ghi')}
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        districtSort === 'ghi'
                          ? 'bg-[#1C2321] dark:bg-[#ECE9E0] text-[#FCFBF7] dark:text-[#111615]'
                          : 'text-[#59635E] dark:text-[#9CA5A0] hover:bg-[#EBE5D8] dark:hover:bg-[#222B28]'
                      }`}
                    >
                      {t.sortByGhi}
                    </button>
                    <button
                      type="button"
                      onClick={() => setDistrictSort('name')}
                      className={`px-2 py-0.5 rounded cursor-pointer ${
                        districtSort === 'name'
                          ? 'bg-[#1C2321] dark:bg-[#ECE9E0] text-[#FCFBF7] dark:text-[#111615]'
                          : 'text-[#59635E] dark:text-[#9CA5A0] hover:bg-[#EBE5D8] dark:hover:bg-[#222B28]'
                      }`}
                    >
                      {t.sortByName}
                    </button>
                  </div>
                </div>

                <div className="border border-[#D8D0C1] dark:border-[#2E3834] rounded divide-y divide-[#EBE5D8] dark:divide-[#26302C] max-h-72 overflow-y-auto">
                  {childDistricts.map((dist) => {
                    const isSel = selectedDistrictId === dist.id;
                    const sc = getActiveScore(dist, scale);
                    return (
                      <button
                        key={dist.id}
                        type="button"
                        onClick={() => onSelectDistrict(dist.id, dist.provinceId)}
                        className={`w-full px-3 py-2 flex items-center justify-between text-left transition-colors cursor-pointer ${
                          isSel
                            ? 'bg-[#EBE5D8] dark:bg-[#222B28] font-semibold'
                            : 'hover:bg-[#F5F1E8] dark:hover:bg-[#1E2623]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-xs font-medium text-[#1C2321] dark:text-[#ECE9E0] truncate">
                            {dist.name}
                          </div>
                          <div className="text-[11px] font-mono-tabular text-[#767E79] dark:text-[#8E9893]">
                            {dist.ghi} kWh/m² · {dist.slopeDeg}° · {getActivePayback(dist, scale)} {t.unitYears}
                          </div>
                        </div>
                        <div className="text-right shrink-0 ml-2">
                          <div className="font-mono-tabular text-xs font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
                            {sc}
                          </div>
                          <div className="text-[10px] text-[#59635E] dark:text-[#9CA5A0]">
                            {verdictText(getActiveVerdict(dist, scale), t)}
                          </div>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Author Attribution Footer */}
      <footer className="shrink-0 bg-[#1C2321] text-[#FCFBF7] px-4 py-2.5 border-t border-[#2E3632] flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <img
            src={`${import.meta.env.BASE_URL}assets/brand/transparent_white_logo_72bdfb0c.png`}
            alt="Logo"
            className="h-7 w-7 object-contain shrink-0"
          />
          <div className="min-w-0 leading-tight">
            <div className="font-display text-xs font-semibold tracking-wide text-[#FCFBF7] truncate">
              Çağan Aydınoğlu
            </div>
            <div className="text-[10px] text-[#AEB6B2] truncate">
              {lang === 'tr' ? 'Türkiye Güneş Atlası' : 'Turkiye Solar Atlas'}
            </div>
          </div>
        </div>
        <a
          href="https://github.com/caganaydinoglu"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded border border-white/20 text-[11px] font-mono-tabular text-[#FCFBF7] hover:bg-white/10 transition-colors shrink-0"
        >
          <span>@caganaydinoglu</span>
        </a>
      </footer>
    </aside>
  );
}
