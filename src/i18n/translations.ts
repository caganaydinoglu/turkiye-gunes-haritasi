export type Lang = 'tr' | 'en';

export interface TranslationDict {
  brandTitle: string;
  navMap: string;
  navRankings: string;
  navMethodology: string;
  navCompare: string;
  langSwitchLabel: string;
  primaryActionReset: string;
  searchPlaceholder: string;
  searchNoResults: string;
  allTurkey: string;
  northernCyprus: string;
  southernCyprus: string;
  provincesCountLabel: string;
  districtsCountLabel: string;
  installationScale: string;
  scaleUtility: string;
  scaleUtilityDesc: string;
  scaleRooftop: string;
  scaleRooftopDesc: string;
  mapMode: string;
  modeFeasibility: string;
  modeIrradiance: string;
  modePayback: string;
  modeTopography: string;
  terrainLayers: string;
  layerBorders: string;
  layerDistricts: string;
  layerRivers: string;
  layerMountains: string;
  layerVegetation: string;
  layerLabels: string;
  zoomHint: string;
  zoomIn: string;
  zoomOut: string;
  resetView: string;
  selectPromptTitle: string;
  selectPromptBody: string;
  provinceSummary: string;
  districtAnalysis: string;
  backToProvince: string;
  backToCountry: string;
  verdictOptimal: string;
  verdictSuitable: string;
  verdictModerate: string;
  verdictMarginal: string;
  verdictUnsuitable: string;
  metricScore: string;
  metricGhi: string;
  metricPvout: string;
  metricGeneration: string;
  metricPayback: string;
  metricCapacityFactor: string;
  metricElevation: string;
  metricSlope: string;
  metricBiome: string;
  metricRegion: string;
  slopeFlat: string;
  slopeGentle: string;
  slopeHilly: string;
  slopeSteep: string;
  biomeSteppe: string;
  biomeBlackSeaForest: string;
  biomeMedMaquis: string;
  biomeAegeanOlive: string;
  biomeAlpine: string;
  biomeSemiAridPlain: string;
  biomeMesaryaPlain: string;
  biomeCoastalDelta: string;
  whyThisVerdict: string;
  districtsInProvince: string;
  sortByScore: string;
  sortByGhi: string;
  sortByName: string;
  filterAll: string;
  compareAdd: string;
  compareRemove: string;
  comparePanelTitle: string;
  compareEmpty: string;
  rankingsTitle: string;
  rankingsSubtitle: string;
  rankingsTabProvinces: string;
  rankingsTabDistricts: string;
  colRank: string;
  colLocation: string;
  colProvince: string;
  colVerdict: string;
  colGhi: string;
  colPvout: string;
  colPayback: string;
  colScore: string;
  methodologyTitle: string;
  methodologySubtitle: string;
  unitYears: string;
  unitMeters: string;
  unitHours: string;
  sunshineHours: string;
  viewDistrictsHint: string;
  zoomLevelLabel: string;
  neighborLand: string;
  europeRoadmapNote: string;
  clearComparison: string;
  topDistrictsPreview: string;
  constraintsTitle: string;
  advantagesTitle: string;
  seaBlackSea: string;
  seaMarmara: string;
  seaAegean: string;
  seaMed: string;
}

export const TRANSLATIONS: Record<Lang, TranslationDict> = {
  tr: {
    brandTitle: 'Türkiye Güneş Atlası',
    navMap: 'Harita',
    navRankings: 'Sıralama',
    navCompare: 'Karşılaştır',
    navMethodology: 'Yöntem',
    langSwitchLabel: 'EN',
    primaryActionReset: 'Tüm Türkiye',
    searchPlaceholder: 'İl veya ilçe ara (ör. Karapınar, Lefkoşa, Çankaya)...',
    searchNoResults: 'Eşleşen il veya ilçe bulunamadı.',
    allTurkey: 'Türkiye ve Kuzey Kıbrıs',
    northernCyprus: 'Kuzey Kıbrıs',
    southernCyprus: 'Güney Kıbrıs',
    provincesCountLabel: '81 İl · Kuzey Kıbrıs',
    districtsCountLabel: '979 İlçe',
    installationScale: 'Santral Ölçeği',
    scaleUtility: 'Arazi GES (1 MWp)',
    scaleUtilityDesc: 'Ticari / Şebeke Bağlantılı',
    scaleRooftop: 'Çatı GES (10 kWp)',
    scaleRooftopDesc: 'Öz Tüketim / Konut & Sanayi',
    mapMode: 'Harita Katmanı',
    modeFeasibility: 'GES Uygunluğu',
    modeIrradiance: 'Güneş Işınımı',
    modePayback: 'Amortisman',
    modeTopography: 'Arazi ve Örtü',
    terrainLayers: 'Coğrafi Katmanlar',
    layerBorders: 'İl ve İlçe Sınırları',
    layerDistricts: 'İlçe Bölgeleri',
    layerRivers: 'Irmaklar ve Göller',
    layerMountains: 'Dağlar ve Yükselti',
    layerVegetation: 'Bitki Örtüsü',
    layerLabels: 'Yer Adları',
    zoomHint: 'Yakınlaştıkça ilçe sınırları, dağ sırtları, ırmaklar ve bitki örtüsü belirginleşir',
    zoomIn: 'Yakınlaştır',
    zoomOut: 'Uzaklaştır',
    resetView: 'Haritayı Sıfırla',
    selectPromptTitle: 'Bir İl veya İlçe Seçin',
    selectPromptBody:
      'Harita üzerinde herhangi bir ile veya yakınlaşarak doğrudan bir ilçeye tıklayın. Güneş ışınımı, eğim, bitki örtüsü ve geri dönüş süresi analizini anında inceleyin.',
    provinceSummary: 'İl Geneli Analizi',
    districtAnalysis: 'İlçe Düzeyinde Fizibilite',
    backToProvince: 'İl Görünümüne Dön',
    backToCountry: 'Genel Haritaya Dön',
    verdictOptimal: 'Çok Uygun',
    verdictSuitable: 'Mantıklı',
    verdictModerate: 'Koşullu Uygun',
    verdictMarginal: 'Sınırlı (Çatı Önerilir)',
    verdictUnsuitable: 'Düşük Verim',
    metricScore: 'Uygunluk Puanı',
    metricGhi: 'Yıllık Işınım (GHI)',
    metricPvout: 'Özgül Verim (PVOUT)',
    metricGeneration: 'Tahmini Üretim',
    metricPayback: 'Geri Dönüş (Amortisman)',
    metricCapacityFactor: 'Kapasite Faktörü',
    metricElevation: 'Ortalama Rakım',
    metricSlope: 'Arazi Eğimi',
    metricBiome: 'Baskın Bitki Örtüsü',
    metricRegion: 'Coğrafi Bölge',
    slopeFlat: 'Düz Ova (<3°)',
    slopeGentle: 'Hafif Eğimli (3°–8°)',
    slopeHilly: 'Engebeli (8°–15°)',
    slopeSteep: 'Dik Dağlık (>15°)',
    biomeSteppe: 'Bozkır ve Yarı Kurak Plato',
    biomeBlackSeaForest: 'Karadeniz Nemli Ormanı',
    biomeMedMaquis: 'Akdeniz Maki ve Kızılçam',
    biomeAegeanOlive: 'Ege Zeytinlik ve Maki Kuşağı',
    biomeAlpine: 'Yüksek Dağlık ve Alpin Çayır',
    biomeSemiAridPlain: 'Yarı Kurak Güneydoğu Ovası',
    biomeMesaryaPlain: 'Mesarya Yarı Kurak Ovası',
    biomeCoastalDelta: 'Kıyı Alüvyal Deltası',
    whyThisVerdict: 'Fizibilite Değerlendirmesi',
    districtsInProvince: 'İlçeler',
    sortByScore: 'Puana Göre',
    sortByGhi: 'Işınıma Göre',
    sortByName: 'Ada Göre',
    filterAll: 'Tümü',
    compareAdd: 'Karşılaştırmaya Ekle',
    compareRemove: 'Karşılaştırmadan Çıkar',
    comparePanelTitle: 'Bölge Karşılaştırma',
    compareEmpty: 'Karşılaştırmak için en fazla 4 il veya ilçe seçin.',
    rankingsTitle: 'İl ve İlçe Güneş Enerjisi Sıralaması',
    rankingsSubtitle: 'Işınım, topoğrafik eğim, arazi örtüsü ve amortisman süresine göre kapsamlı sıralama.',
    rankingsTabProvinces: 'İller ve Kuzey Kıbrıs (82)',
    rankingsTabDistricts: 'Tüm İlçeler (979)',
    colRank: 'Sıra',
    colLocation: 'Bölge',
    colProvince: 'İl',
    colVerdict: 'Değerlendirme',
    colGhi: 'GHI (kWh/m²)',
    colPvout: 'PVOUT (kWh/kWp)',
    colPayback: 'Amortisman',
    colScore: 'Puan',
    methodologyTitle: 'Analiz Metodolojisi ve Coğrafi Model',
    methodologySubtitle:
      'Güneş enerjisi yatırımı yalnızca güneşlenme süresine değil; arazi eğimine, bitki örtüsüne, rakım kaynaklı panel soğumasına ve bulutluluk rejimine bağlıdır.',
    unitYears: 'yıl',
    unitMeters: 'm',
    unitHours: 'saat/yıl',
    sunshineHours: 'Güneşlenme Süresi',
    viewDistrictsHint: 'İlçeleri görmek için yakınlaşın veya bir il seçin',
    zoomLevelLabel: 'Ölçek',
    neighborLand: 'Komşu Ülke',
    europeRoadmapNote: 'Kapsam: Türkiye (81 il, 973 ilçe) ve Kuzey Kıbrıs (6 ilçe).',
    clearComparison: 'Listeyi Temizle',
    topDistrictsPreview: 'En Yüksek Potansiyelli İlçeler',
    constraintsTitle: 'Kısıtlar ve Dikkat Edilecekler',
    advantagesTitle: 'Öne Çıkan Avantajlar',
    seaBlackSea: 'Karadeniz',
    seaMarmara: 'Marmara Denizi',
    seaAegean: 'Ege Denizi',
    seaMed: 'Akdeniz',
  },
  en: {
    brandTitle: 'Turkiye Solar Atlas',
    navMap: 'Map',
    navRankings: 'Rankings',
    navCompare: 'Compare',
    navMethodology: 'Methodology',
    langSwitchLabel: 'TR',
    primaryActionReset: 'Full Extent',
    searchPlaceholder: 'Search province or district (e.g. Karapınar, Lefkoşa, Çankaya)...',
    searchNoResults: 'No matching province or district found.',
    allTurkey: 'Turkiye & Northern Cyprus',
    northernCyprus: 'Northern Cyprus',
    southernCyprus: 'Southern Cyprus',
    provincesCountLabel: '81 Provinces · Northern Cyprus',
    districtsCountLabel: '979 Districts',
    installationScale: 'Installation Scale',
    scaleUtility: 'Utility Ground (1 MWp)',
    scaleUtilityDesc: 'Grid-Scale Solar Farm',
    scaleRooftop: 'Rooftop PV (10 kWp)',
    scaleRooftopDesc: 'Self-Consumption / Commercial',
    mapMode: 'Analytical Layer',
    modeFeasibility: 'Solar Feasibility',
    modeIrradiance: 'Solar Irradiance',
    modePayback: 'Payback Period',
    modeTopography: 'Terrain & Cover',
    terrainLayers: 'Cartographic Layers',
    layerBorders: 'Province & District Borders',
    layerDistricts: 'District Polygons',
    layerRivers: 'Rivers & Lakes',
    layerMountains: 'Mountains & Relief',
    layerVegetation: 'Vegetation Cover',
    layerLabels: 'Place Labels',
    zoomHint: 'Zoom in to reveal district borders, mountain ridges, rivers, and vegetation cover',
    zoomIn: 'Zoom In',
    zoomOut: 'Zoom Out',
    resetView: 'Reset Map',
    selectPromptTitle: 'Select a Province or District',
    selectPromptBody:
      'Click any province on the map, or zoom in to inspect individual districts. Examine solar irradiance, terrain slope, vegetation constraints, and payback horizon.',
    provinceSummary: 'Province Overview',
    districtAnalysis: 'District-Level Feasibility',
    backToProvince: 'Back to Province',
    backToCountry: 'Back to Atlas',
    verdictOptimal: 'Highly Suitable',
    verdictSuitable: 'Feasible',
    verdictModerate: 'Conditional',
    verdictMarginal: 'Marginal (Rooftop)',
    verdictUnsuitable: 'Low Viability',
    metricScore: 'Feasibility Score',
    metricGhi: 'Annual Irradiance (GHI)',
    metricPvout: 'Specific Yield (PVOUT)',
    metricGeneration: 'Estimated Output',
    metricPayback: 'Simple Payback',
    metricCapacityFactor: 'Capacity Factor',
    metricElevation: 'Mean Elevation',
    metricSlope: 'Terrain Slope',
    metricBiome: 'Dominant Vegetation',
    metricRegion: 'Geographical Region',
    slopeFlat: 'Flat Plain (<3°)',
    slopeGentle: 'Gentle Slope (3°–8°)',
    slopeHilly: 'Hilly Terrain (8°–15°)',
    slopeSteep: 'Steep Mountainous (>15°)',
    biomeSteppe: 'Anatolian Steppe & Plateau',
    biomeBlackSeaForest: 'Black Sea Temperate Forest',
    biomeMedMaquis: 'Mediterranean Maquis & Pine',
    biomeAegeanOlive: 'Aegean Olive & Maquis Belt',
    biomeAlpine: 'Alpine Highland & Meadow',
    biomeSemiAridPlain: 'Southeastern Semi-Arid Plain',
    biomeMesaryaPlain: 'Mesaoria Semi-Arid Plain',
    biomeCoastalDelta: 'Coastal Alluvial Delta',
    whyThisVerdict: 'Feasibility Assessment',
    districtsInProvince: 'Districts',
    sortByScore: 'By Score',
    sortByGhi: 'By Irradiance',
    sortByName: 'By Name',
    filterAll: 'All',
    compareAdd: 'Add to Compare',
    compareRemove: 'Remove from Compare',
    comparePanelTitle: 'Regional Comparison',
    compareEmpty: 'Select up to 4 provinces or districts to compare side by side.',
    rankingsTitle: 'Solar Feasibility Rankings',
    rankingsSubtitle: 'Comprehensive ranking across solar irradiation, terrain slope, land cover, and payback years.',
    rankingsTabProvinces: 'Provinces & Northern Cyprus (82)',
    rankingsTabDistricts: 'All Districts (979)',
    colRank: 'Rank',
    colLocation: 'Location',
    colProvince: 'Province',
    colVerdict: 'Verdict',
    colGhi: 'GHI (kWh/m²)',
    colPvout: 'PVOUT (kWh/kWp)',
    colPayback: 'Payback',
    colScore: 'Score',
    methodologyTitle: 'Analytical Methodology & Terrain Model',
    methodologySubtitle:
      'Solar viability depends not only on sunshine hours, but also on terrain slope, forest/agricultural cover, ambient temperature derating, and cloud regime.',
    unitYears: 'yrs',
    unitMeters: 'm',
    unitHours: 'hrs/yr',
    sunshineHours: 'Annual Sunshine',
    viewDistrictsHint: 'Zoom in or select a province to inspect its districts',
    zoomLevelLabel: 'Scale',
    neighborLand: 'Neighboring Territory',
    europeRoadmapNote: 'Coverage: Turkiye (81 provinces, 973 districts) and Northern Cyprus (6 districts).',
    clearComparison: 'Clear List',
    topDistrictsPreview: 'Top Performing Districts',
    constraintsTitle: 'Site Constraints',
    advantagesTitle: 'Key Advantages',
    seaBlackSea: 'Black Sea',
    seaMarmara: 'Sea of Marmara',
    seaAegean: 'Aegean Sea',
    seaMed: 'Mediterranean Sea',
  },
};
