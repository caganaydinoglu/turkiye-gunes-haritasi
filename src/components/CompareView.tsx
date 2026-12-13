import { MapPin, X } from 'lucide-react';
import type { Lang, TranslationDict } from '../i18n/translations';
import type { AtlasDataset } from '../data/useGeoData';
import {
  formatBiomeLabel,
  getActivePayback,
  getActiveScore,
  getActiveVerdict,
  getVerdictBadgeStyle,
  type InstallScale,
  type SolarAnalysisResult,
  type VerdictKey,
} from '../data/solarEngine';

interface CompareViewProps {
  dataset: AtlasDataset;
  t: TranslationDict;
  lang: Lang;
  scale: InstallScale;
  onChangeScale: (s: InstallScale) => void;
  compareIds: string[];
  onRemoveCompare: (id: string) => void;
  onClearCompare: () => void;
  onLoadPresetCompare: (ids: string[]) => void;
  onInspectOnMap: (item: SolarAnalysisResult) => void;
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

export function CompareView({
  dataset,
  t,
  lang,
  scale,
  onChangeScale,
  compareIds,
  onRemoveCompare,
  onClearCompare,
  onLoadPresetCompare,
  onInspectOnMap,
}: CompareViewProps) {
  const items = compareIds
    .map((id) => dataset.provinceAnalysis.get(id) || dataset.districtAnalysis.get(id))
    .filter((x): x is SolarAnalysisResult => Boolean(x));

  const loadSampleComparison = () => {
    // Compare Konya (Karapınar / province 42), Şanlıurfa (63), Kuzey Kıbrıs (NCY), and Rize (53)
    const karapinar = dataset.districts.find(
      (d) => d.properties.provinceId === '42' && d.properties.name.toLocaleLowerCase('tr-TR') === 'karapınar'
    );
    const ids = [
      karapinar ? karapinar.properties.id : '42',
      '63',
      'NCY',
      '53',
    ];
    onLoadPresetCompare(ids);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#F5F1E8] dark:bg-[#111615] px-4 lg:px-8 py-6">
      <div className="max-w-6xl mx-auto space-y-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-[#D8D0C1] dark:border-[#2E3834] pb-5">
          <div>
            <h1 className="font-display text-2xl lg:text-3xl font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
              {t.comparePanelTitle}
            </h1>
            <p className="text-sm text-[#4C5652] dark:text-[#A9B2AD] mt-1">{t.compareEmpty}</p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="flex items-center gap-1 p-1 bg-[#EBE5D8] dark:bg-[#181F1D] rounded">
              <button
                type="button"
                onClick={() => onChangeScale('utility')}
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap cursor-pointer ${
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
                className={`px-3 py-1.5 text-xs font-medium rounded whitespace-nowrap cursor-pointer ${
                  scale === 'rooftop'
                    ? 'bg-[#FCFBF7] dark:bg-[#222B28] text-[#1C2321] dark:text-[#ECE9E0] font-semibold'
                    : 'text-[#59635E] dark:text-[#9CA5A0]'
                }`}
              >
                {t.scaleRooftop}
              </button>
            </div>
            {items.length > 0 && (
              <button
                type="button"
                onClick={onClearCompare}
                className="px-3 py-1.5 text-xs font-medium text-[#4C5652] dark:text-[#CBD3CE] border border-[#D8D0C1] dark:border-[#2E3834] bg-[#FCFBF7] dark:bg-[#181F1D] rounded hover:bg-[#EBE5D8] dark:hover:bg-[#222B28] cursor-pointer whitespace-nowrap"
              >
                {t.clearComparison}
              </button>
            )}
          </div>
        </div>

        {items.length === 0 ? (
          <div className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded p-8 text-center space-y-4">
            <p className="text-sm text-[#4C5652] dark:text-[#A9B2AD] max-w-lg mx-auto">{t.compareEmpty}</p>
            <button
              type="button"
              onClick={loadSampleComparison}
              className="px-4 py-2 text-xs font-semibold text-[#FCFBF7] dark:text-[#111615] bg-[#1C2321] dark:bg-[#ECE9E0] rounded hover:bg-[#313B38] dark:hover:bg-[#D8D2C5] transition-colors cursor-pointer"
            >
              {lang === 'tr'
                ? 'Örnek Karşılaştırma Yükle (Karapınar · Şanlıurfa · Kuzey Kıbrıs · Rize)'
                : 'Load Sample Comparison (Karapınar · Şanlıurfa · Northern Cyprus · Rize)'}
            </button>
          </div>
        ) : (
          <div className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#D8D0C1] dark:border-[#2E3834] bg-[#EBE5D8]/50 dark:bg-[#222B28]/80">
                  <th className="py-3.5 px-4 text-xs font-semibold text-[#4C5652] dark:text-[#CBD3CE] w-48">
                    {lang === 'tr' ? 'Ölçüt' : 'Metric'}
                  </th>
                  {items.map((item) => (
                    <th key={item.id} className="py-3.5 px-4 min-w-[190px] align-top">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <div className="font-display text-base font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
                            {item.name === 'Kuzey Kıbrıs' ? t.northernCyprus : item.name}
                          </div>
                          <div className="text-[11px] font-normal text-[#767E79] dark:text-[#8E9893]">
                            {item.isDistrict
                              ? item.provinceName === 'Kuzey Kıbrıs'
                                ? t.northernCyprus
                                : item.provinceName
                              : lang === 'tr'
                              ? item.regionNameTr
                              : item.regionNameEn}
                          </div>
                        </div>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => onInspectOnMap(item)}
                            title={t.navMap}
                            className="p-1 text-[#59635E] dark:text-[#9CA5A0] hover:text-[#1B6B45] dark:hover:text-[#4CD38A] cursor-pointer"
                          >
                            <MapPin className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRemoveCompare(item.id)}
                            title={t.compareRemove}
                            className="p-1 text-[#59635E] dark:text-[#9CA5A0] hover:text-[#1C2321] dark:hover:text-[#ECE9E0] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBE5D8] dark:divide-[#26302C] text-xs">
                <tr>
                  <td className="py-3 px-4 text-[#59635E] dark:text-[#9CA5A0]">{t.colVerdict}</td>
                  {items.map((item) => {
                    const v = getActiveVerdict(item, scale);
                    const s = getVerdictBadgeStyle(v);
                    return (
                      <td key={item.id} className={`py-3 px-4 font-semibold ${s.text}`}>
                        {verdictText(v, t)}
                      </td>
                    );
                  })}
                </tr>
                <tr>
                  <td className="py-3 px-4 text-[#59635E] dark:text-[#9CA5A0]">{t.metricScore}</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 px-4 font-mono-tabular text-sm font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
                      {getActiveScore(item, scale)} / 100
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 text-[#59635E] dark:text-[#9CA5A0]">{t.metricGhi}</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 px-4 font-mono-tabular text-[#1C2321] dark:text-[#ECE9E0]">
                      {item.ghi} kWh/m²
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 text-[#59635E] dark:text-[#9CA5A0]">{t.metricPvout}</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 px-4 font-mono-tabular text-[#1C2321] dark:text-[#ECE9E0]">
                      {item.pvout} kWh/kWp
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 text-[#59635E] dark:text-[#9CA5A0]">{t.metricGeneration}</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 px-4 font-mono-tabular text-[#1C2321] dark:text-[#ECE9E0]">
                      {scale === 'utility' ? `${item.annualMwh1Mw} MWh` : `${item.annualKwh10Kw} kWh`}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 text-[#59635E] dark:text-[#9CA5A0]">{t.metricPayback}</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 px-4 font-mono-tabular font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
                      {getActivePayback(item, scale)} {t.unitYears}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 text-[#59635E] dark:text-[#9CA5A0]">{t.sunshineHours}</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 px-4 font-mono-tabular text-[#1C2321] dark:text-[#ECE9E0]">
                      {item.sunshineHours} {t.unitHours}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 text-[#59635E] dark:text-[#9CA5A0]">{t.metricElevation}</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 px-4 font-mono-tabular text-[#1C2321] dark:text-[#ECE9E0]">
                      {item.elevation} {t.unitMeters}
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 text-[#59635E] dark:text-[#9CA5A0]">{t.metricSlope}</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 px-4 font-mono-tabular text-[#1C2321] dark:text-[#ECE9E0]">
                      {item.slopeDeg}°
                    </td>
                  ))}
                </tr>
                <tr>
                  <td className="py-3 px-4 text-[#59635E] dark:text-[#9CA5A0]">{t.metricBiome}</td>
                  {items.map((item) => (
                    <td key={item.id} className="py-3 px-4 text-[#353D39] dark:text-[#CBD3CE]">
                      {formatBiomeLabel(item.biome, lang)}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
