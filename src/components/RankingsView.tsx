import { useMemo, useState } from 'react';
import { ArrowUpDown, MapPin, Plus, Check, Search } from 'lucide-react';
import type { Lang, TranslationDict } from '../i18n/translations';
import type { AtlasDataset } from '../data/useGeoData';
import {
  REGION_NAMES,
  formatBiomeLabel,
  getActivePayback,
  getActiveScore,
  getActiveVerdict,
  getVerdictBadgeStyle,
  type GeoRegionKey,
  type InstallScale,
  type SolarAnalysisResult,
  type VerdictKey,
} from '../data/solarEngine';

interface RankingsViewProps {
  dataset: AtlasDataset;
  t: TranslationDict;
  lang: Lang;
  scale: InstallScale;
  onChangeScale: (s: InstallScale) => void;
  onInspectOnMap: (item: SolarAnalysisResult) => void;
  compareIds: string[];
  onToggleCompare: (id: string) => void;
}

type SortKey = 'score' | 'ghi' | 'pvout' | 'payback' | 'slope';

function verdictText(v: VerdictKey, t: TranslationDict): string {
  switch (v) {
    case 'optimal': return t.verdictOptimal;
    case 'suitable': return t.verdictSuitable;
    case 'moderate': return t.verdictModerate;
    case 'marginal': return t.verdictMarginal;
    case 'unsuitable': return t.verdictUnsuitable;
  }
}

export function RankingsView({
  dataset,
  t,
  lang,
  scale,
  onChangeScale,
  onInspectOnMap,
  compareIds,
  onToggleCompare,
}: RankingsViewProps) {
  const [tab, setTab] = useState<'provinces' | 'districts'>('provinces');
  const [regionFilter, setRegionFilter] = useState<GeoRegionKey | 'all'>('all');
  const [query, setQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('score');
  const [sortAsc, setSortAsc] = useState(false);
  const [page, setPage] = useState(0);

  const pageSize = 50;

  const baseList = useMemo(() => {
    return tab === 'provinces'
      ? Array.from(dataset.provinceAnalysis.values())
      : Array.from(dataset.districtAnalysis.values());
  }, [tab, dataset]);

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLocaleLowerCase('tr-TR');
    const filtered = baseList.filter((item) => {
      if (regionFilter !== 'all' && item.regionKey !== regionFilter) return false;
      if (q) {
        const nm = (item.name === 'Kuzey Kıbrıs' ? t.northernCyprus : item.name).toLocaleLowerCase('tr-TR');
        const pr = (item.provinceName === 'Kuzey Kıbrıs' ? t.northernCyprus : item.provinceName).toLocaleLowerCase('tr-TR');
        if (!nm.includes(q) && !pr.includes(q)) return false;
      }
      return true;
    });

    return [...filtered].sort((a, b) => {
      let diff = 0;
      if (sortKey === 'score') diff = getActiveScore(a, scale) - getActiveScore(b, scale);
      else if (sortKey === 'ghi') diff = a.ghi - b.ghi;
      else if (sortKey === 'pvout') diff = a.pvout - b.pvout;
      else if (sortKey === 'payback') diff = getActivePayback(a, scale) - getActivePayback(b, scale);
      else if (sortKey === 'slope') diff = a.slopeDeg - b.slopeDeg;
      return sortAsc ? diff : -diff;
    });
  }, [baseList, regionFilter, query, sortKey, sortAsc, scale, t.northernCyprus]);

  const totalPages = Math.max(1, Math.ceil(filteredAndSorted.length / pageSize));
  const safePage = Math.min(page, totalPages - 1);
  const visibleRows = filteredAndSorted.slice(safePage * pageSize, (safePage + 1) * pageSize);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortAsc((v) => !v);
    } else {
      setSortKey(key);
      setSortAsc(key === 'payback' || key === 'slope');
    }
    setPage(0);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#F5F1E8] dark:bg-[#111615] px-4 lg:px-8 py-6">
      <div className="max-w-6xl mx-auto space-y-5">
        {/* Header Row */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#D8D0C1] dark:border-[#2E3834] pb-5">
          <div>
            <h1 className="font-display text-2xl lg:text-3xl font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
              {t.rankingsTitle}
            </h1>
            <p className="text-sm text-[#4C5652] dark:text-[#A9B2AD] mt-1 max-w-2xl">
              {t.rankingsSubtitle}
            </p>
          </div>

          <div className="flex items-center gap-1 p-1 bg-[#EBE5D8] dark:bg-[#181F1D] rounded shrink-0 self-start md:self-auto">
            <button
              type="button"
              onClick={() => onChangeScale('utility')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                scale === 'utility'
                  ? 'bg-[#FCFBF7] dark:bg-[#222B28] text-[#1C2321] dark:text-[#ECE9E0] font-semibold'
                  : 'text-[#59635E] dark:text-[#9CA5A0]'
              }`}
            >
              {t.scaleUtility}
            </button>
            <button
              type="button"
              onClick={() => onChangeScale('rooftop')}
              className={`px-3 py-1.5 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer ${
                scale === 'rooftop'
                  ? 'bg-[#FCFBF7] dark:bg-[#222B28] text-[#1C2321] dark:text-[#ECE9E0] font-semibold'
                  : 'text-[#59635E] dark:text-[#9CA5A0]'
              }`}
            >
              {t.scaleRooftop}
            </button>
          </div>
        </div>

        {/* Filter & Tab Controls */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 bg-[#EBE5D8] dark:bg-[#181F1D] rounded self-start">
            <button
              type="button"
              onClick={() => {
                setTab('provinces');
                setPage(0);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap cursor-pointer ${
                tab === 'provinces'
                  ? 'bg-[#FCFBF7] dark:bg-[#222B28] text-[#1C2321] dark:text-[#ECE9E0] font-semibold'
                  : 'text-[#59635E] dark:text-[#9CA5A0]'
              }`}
            >
              {t.rankingsTabProvinces}
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('districts');
                setPage(0);
              }}
              className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap cursor-pointer ${
                tab === 'districts'
                  ? 'bg-[#FCFBF7] dark:bg-[#222B28] text-[#1C2321] dark:text-[#ECE9E0] font-semibold'
                  : 'text-[#59635E] dark:text-[#9CA5A0]'
              }`}
            >
              {t.rankingsTabDistricts}
            </button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-[#767E79] dark:text-[#8E9893] absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(0);
                }}
                placeholder={t.searchPlaceholder}
                className="pl-8 pr-3 py-1.5 text-xs bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded text-[#1C2321] dark:text-[#ECE9E0] placeholder:text-[#767E79] dark:placeholder:text-[#7B8580] w-60 focus:outline-none focus:border-[#1B6B45] dark:focus:border-[#4CD38A]"
              />
            </div>

            <select
              value={regionFilter}
              onChange={(e) => {
                setRegionFilter(e.target.value as GeoRegionKey | 'all');
                setPage(0);
              }}
              className="px-3 py-1.5 text-xs bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded text-[#1C2321] dark:text-[#ECE9E0] focus:outline-none focus:border-[#1B6B45] dark:focus:border-[#4CD38A] cursor-pointer"
            >
              <option value="all">{t.filterAll}</option>
              {(Object.keys(REGION_NAMES) as GeoRegionKey[]).map((rk) => (
                <option key={rk} value={rk}>
                  {lang === 'tr' ? REGION_NAMES[rk].tr : REGION_NAMES[rk].en}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* High-Density Data Table */}
        <div className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#D8D0C1] dark:border-[#2E3834] bg-[#EBE5D8]/60 dark:bg-[#222B28]/80 text-[11px] font-semibold text-[#4C5652] dark:text-[#CBD3CE]">
                <th className="py-2.5 px-3 w-12">{t.colRank}</th>
                <th className="py-2.5 px-3">{t.colLocation}</th>
                {tab === 'districts' && <th className="py-2.5 px-3">{t.colProvince}</th>}
                <th className="py-2.5 px-3">{t.metricBiome}</th>
                <th className="py-2.5 px-3">{t.colVerdict}</th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('ghi')}
                    className="inline-flex items-center gap-1 hover:text-[#1C2321] dark:hover:text-[#ECE9E0] cursor-pointer"
                  >
                    <span>{t.colGhi}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('pvout')}
                    className="inline-flex items-center gap-1 hover:text-[#1C2321] dark:hover:text-[#ECE9E0] cursor-pointer"
                  >
                    <span>{t.colPvout}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('slope')}
                    className="inline-flex items-center gap-1 hover:text-[#1C2321] dark:hover:text-[#ECE9E0] cursor-pointer"
                  >
                    <span>{lang === 'tr' ? 'Eğim' : 'Slope'}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('payback')}
                    className="inline-flex items-center gap-1 hover:text-[#1C2321] dark:hover:text-[#ECE9E0] cursor-pointer"
                  >
                    <span>{t.colPayback}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right">
                  <button
                    type="button"
                    onClick={() => handleSort('score')}
                    className="inline-flex items-center gap-1 hover:text-[#1C2321] dark:hover:text-[#ECE9E0] cursor-pointer"
                  >
                    <span>{t.colScore}</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </button>
                </th>
                <th className="py-2.5 px-3 text-right w-24"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBE5D8] dark:divide-[#26302C] text-xs">
              {visibleRows.map((item, idx) => {
                const rank = safePage * pageSize + idx + 1;
                const verdict = getActiveVerdict(item, scale);
                const vStyle = getVerdictBadgeStyle(verdict);
                const isCompared = compareIds.includes(item.id);
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-[#F5F1E8]/80 dark:hover:bg-[#222B28]/70 transition-colors"
                  >
                    <td className="py-2.5 px-3 font-mono-tabular text-[#767E79] dark:text-[#8E9893]">{rank}</td>
                    <td className="py-2.5 px-3 font-medium text-[#1C2321] dark:text-[#ECE9E0]">
                      {item.name === 'Kuzey Kıbrıs' ? t.northernCyprus : item.name}
                    </td>
                    {tab === 'districts' && (
                      <td className="py-2.5 px-3 text-[#4C5652] dark:text-[#A9B2AD]">
                        {item.provinceName === 'Kuzey Kıbrıs' ? t.northernCyprus : item.provinceName}
                      </td>
                    )}
                    <td className="py-2.5 px-3 text-[#4C5652] dark:text-[#A9B2AD] max-w-[180px] truncate">
                      {formatBiomeLabel(item.biome, lang)}
                    </td>
                    <td className={`py-2.5 px-3 font-medium ${vStyle.text} whitespace-nowrap`}>
                      {verdictText(verdict, t)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-tabular text-[#1C2321] dark:text-[#ECE9E0]">
                      {item.ghi}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-tabular text-[#1C2321] dark:text-[#ECE9E0]">
                      {item.pvout}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-tabular text-[#4C5652] dark:text-[#A9B2AD]">
                      {item.slopeDeg}°
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-tabular text-[#1C2321] dark:text-[#ECE9E0]">
                      {getActivePayback(item, scale)} {t.unitYears}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono-tabular font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
                      {getActiveScore(item, scale)}
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onToggleCompare(item.id)}
                          title={isCompared ? t.compareRemove : t.compareAdd}
                          className={`p-1 rounded border cursor-pointer ${
                            isCompared
                              ? 'bg-[#1C2321] dark:bg-[#ECE9E0] text-[#FCFBF7] dark:text-[#111615] border-[#1C2321] dark:border-[#ECE9E0]'
                              : 'bg-[#FCFBF7] dark:bg-[#111615] text-[#4C5652] dark:text-[#A9B2AD] border-[#D8D0C1] dark:border-[#2E3834] hover:bg-[#EBE5D8] dark:hover:bg-[#222B28]'
                          }`}
                        >
                          {isCompared ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => onInspectOnMap(item)}
                          title={t.navMap}
                          className="p-1 rounded border border-[#D8D0C1] dark:border-[#2E3834] bg-[#FCFBF7] dark:bg-[#111615] text-[#4C5652] dark:text-[#A9B2AD] hover:text-[#1B6B45] dark:hover:text-[#4CD38A] hover:border-[#1B6B45] dark:hover:border-[#4CD38A] cursor-pointer"
                        >
                          <MapPin className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between text-xs text-[#4C5652] dark:text-[#A9B2AD]">
            <span>
              {safePage * pageSize + 1}–{Math.min((safePage + 1) * pageSize, filteredAndSorted.length)} /{' '}
              {filteredAndSorted.length}
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage === 0}
                onClick={() => setPage((p) => Math.max(0, p - 1))}
                className="px-3 py-1 border border-[#D8D0C1] dark:border-[#2E3834] bg-[#FCFBF7] dark:bg-[#181F1D] rounded disabled:opacity-40 cursor-pointer"
              >
                {lang === 'tr' ? 'Önceki' : 'Previous'}
              </button>
              <span className="font-mono-tabular">
                {safePage + 1} / {totalPages}
              </span>
              <button
                type="button"
                disabled={safePage >= totalPages - 1}
                onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
                className="px-3 py-1 border border-[#D8D0C1] dark:border-[#2E3834] bg-[#FCFBF7] dark:bg-[#181F1D] rounded disabled:opacity-40 cursor-pointer"
              >
                {lang === 'tr' ? 'Sonraki' : 'Next'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
