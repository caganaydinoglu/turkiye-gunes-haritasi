import { useCallback, useEffect, useState } from 'react';
import { TRANSLATIONS, type Lang } from './i18n/translations';
import { useGeoData } from './data/useGeoData';
import type { InstallScale, SolarAnalysisResult } from './data/solarEngine';
import { TopBar, type AppView } from './components/TopBar';
import {
  TurkeySolarMap,
  type MapColorMode,
  type MapLayerToggles,
} from './components/TurkeySolarMap';
import { AnalysisSidebar } from './components/AnalysisSidebar';
import { RankingsView } from './components/RankingsView';
import { CompareView } from './components/CompareView';
import { MethodologyView } from './components/MethodologyView';

export type ThemeMode = 'light' | 'dark';

export default function App() {
  const [lang, setLang] = useState<Lang>('tr');
  const [theme, setTheme] = useState<ThemeMode>(() => {
    try {
      return localStorage.getItem('tga_theme') === 'dark' ? 'dark' : 'light';
    } catch {
      return 'light';
    }
  });
  const [activeView, setActiveView] = useState<AppView>('map');
  const [scale, setScale] = useState<InstallScale>('utility');
  const [mapMode, setMapMode] = useState<MapColorMode>('feasibility');
  const [layers, setLayers] = useState<MapLayerToggles>({
    borders: true,
    districts: true,
    rivers: true,
    mountains: true,
    vegetation: true,
    labels: true,
  });

  const [selectedProvinceId, setSelectedProvinceId] = useState<string | null>(null);
  const [selectedDistrictId, setSelectedDistrictId] = useState<string | null>(null);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [flyToTrigger, setFlyToTrigger] = useState<{
    lon: number;
    lat: number;
    zoom: number;
    nonce: number;
  } | null>(null);

  const { data, loading, error } = useGeoData();
  const t = TRANSLATIONS[lang];

  useEffect(() => {
    document.documentElement.lang = lang;
    document.title =
      lang === 'tr'
        ? 'Türkiye Güneş Atlası — İl ve İlçe Bazlı GES Fizibilite Haritası'
        : 'Turkiye Solar Atlas — Province & District Solar Feasibility Map';
  }, [lang]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    try {
      localStorage.setItem('tga_theme', theme);
    } catch {
      // ignore storage quota
    }
  }, [theme]);

  const handleToggleLang = useCallback(() => {
    setLang((prev) => (prev === 'tr' ? 'en' : 'tr'));
  }, []);

  const handleToggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  }, []);

  const handleToggleLayer = useCallback((key: keyof MapLayerToggles) => {
    setLayers((prev) => ({ ...prev, [key]: !prev[key] }));
  }, []);

  const handleSelectProvince = useCallback(
    (provinceId: string) => {
      setSelectedProvinceId(provinceId);
      setSelectedDistrictId(null);
      if (!data) return;
      const prov = data.provinceAnalysis.get(provinceId);
      if (prov) {
        setFlyToTrigger({
          lon: prov.lon,
          lat: prov.lat,
          zoom: provinceId === 'NCY' ? 5.2 : 3.2,
          nonce: Date.now(),
        });
      }
    },
    [data]
  );

  const handleSelectDistrict = useCallback(
    (districtId: string, provinceId: string) => {
      setSelectedProvinceId(provinceId);
      setSelectedDistrictId(districtId);
      if (!data) return;
      const dist = data.districtAnalysis.get(districtId);
      if (dist) {
        setFlyToTrigger({
          lon: dist.lon,
          lat: dist.lat,
          zoom: provinceId === 'NCY' ? 6.4 : 4.8,
          nonce: Date.now(),
        });
      }
    },
    [data]
  );

  const handleResetMap = useCallback(() => {
    setSelectedProvinceId(null);
    setSelectedDistrictId(null);
    setFlyToTrigger({ lon: 35.2, lat: 38.6, zoom: 1.0, nonce: Date.now() });
  }, []);

  const handleToggleCompare = useCallback((id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return [...prev.slice(1), id];
      return [...prev, id];
    });
  }, []);

  const handleInspectOnMap = useCallback(
    (item: SolarAnalysisResult) => {
      setActiveView('map');
      if (item.isDistrict) {
        handleSelectDistrict(item.id, item.provinceId);
      } else {
        handleSelectProvince(item.provinceId);
      }
    },
    [handleSelectDistrict, handleSelectProvince]
  );

  return (
    <div className="h-screen w-screen flex flex-col bg-[#F5F1E8] dark:bg-[#111615] text-[#1C2321] dark:text-[#ECE9E0] overflow-hidden">
      <TopBar
        t={t}
        lang={lang}
        isDark={theme === 'dark'}
        onToggleTheme={handleToggleTheme}
        onToggleLang={handleToggleLang}
        activeView={activeView}
        onChangeView={setActiveView}
        compareCount={compareIds.length}
        onResetMap={handleResetMap}
      />

      {loading ? (
        <div className="flex-1 flex items-center justify-center bg-[#F5F1E8] dark:bg-[#111615]">
          <div className="text-center space-y-2">
            <div className="font-display text-xl font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
              {t.brandTitle}
            </div>
            <div className="text-xs font-mono-tabular text-[#59635E] dark:text-[#9CA5A0]">
              {lang === 'tr'
                ? '81 il, 979 ilçe ve topoğrafya katmanları hazırlanıyor...'
                : 'Loading 81 provinces, 979 districts and topographic layers...'}
            </div>
          </div>
        </div>
      ) : error || !data ? (
        <div className="flex-1 flex items-center justify-center bg-[#F5F1E8] dark:bg-[#111615] p-6">
          <div className="max-w-md bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded p-6 text-center space-y-3">
            <h2 className="font-display text-lg font-semibold text-[#9A3412] dark:text-red-400">
              {lang === 'tr' ? 'Harita verisi yüklenemedi' : 'Failed to load map data'}
            </h2>
            <p className="text-xs text-[#4C5652] dark:text-[#A9B2AD]">{error || 'Dataset unavailable'}</p>
          </div>
        </div>
      ) : activeView === 'map' ? (
        <main className="flex-1 flex flex-col lg:flex-row min-h-0 overflow-hidden">
          <div className="flex-1 min-h-[340px] lg:min-h-0 h-full relative">
            <TurkeySolarMap
              dataset={data}
              t={t}
              lang={lang}
              isDark={theme === 'dark'}
              scale={scale}
              mapMode={mapMode}
              layers={layers}
              selectedProvinceId={selectedProvinceId}
              selectedDistrictId={selectedDistrictId}
              flyToTrigger={flyToTrigger}
              onSelectProvince={handleSelectProvince}
              onSelectDistrict={handleSelectDistrict}
              onResetSelection={handleResetMap}
            />
          </div>
          <AnalysisSidebar
            dataset={data}
            t={t}
            lang={lang}
            scale={scale}
            onChangeScale={setScale}
            mapMode={mapMode}
            onChangeMapMode={setMapMode}
            layers={layers}
            onToggleLayer={handleToggleLayer}
            selectedProvinceId={selectedProvinceId}
            selectedDistrictId={selectedDistrictId}
            onSelectProvince={handleSelectProvince}
            onSelectDistrict={handleSelectDistrict}
            onResetSelection={handleResetMap}
            compareIds={compareIds}
            onToggleCompare={handleToggleCompare}
            onOpenMethodology={() => setActiveView('methodology')}
          />
        </main>
      ) : activeView === 'rankings' ? (
        <RankingsView
          dataset={data}
          t={t}
          lang={lang}
          scale={scale}
          onChangeScale={setScale}
          onInspectOnMap={handleInspectOnMap}
          compareIds={compareIds}
          onToggleCompare={handleToggleCompare}
        />
      ) : activeView === 'compare' ? (
        <CompareView
          dataset={data}
          t={t}
          lang={lang}
          scale={scale}
          onChangeScale={setScale}
          compareIds={compareIds}
          onRemoveCompare={(id) => setCompareIds((prev) => prev.filter((x) => x !== id))}
          onClearCompare={() => setCompareIds([])}
          onLoadPresetCompare={(ids) => setCompareIds(ids)}
          onInspectOnMap={handleInspectOnMap}
        />
      ) : (
        <MethodologyView t={t} lang={lang} />
      )}
    </div>
  );
}
