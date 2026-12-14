import type { Lang } from '../../i18n/translations';
import type { BiomeType } from '../geographyFeatures';

export type InstallScale = 'utility' | 'rooftop';
export type VerdictKey = 'optimal' | 'suitable' | 'moderate' | 'marginal' | 'unsuitable';
export type SlopeClass = 'flat' | 'gentle' | 'hilly' | 'steep';
export type GeoRegionKey =
  | 'marmara'
  | 'aegean'
  | 'mediterranean'
  | 'centralAnatolia'
  | 'blackSea'
  | 'easternAnatolia'
  | 'southeasternAnatolia'
  | 'northernCyprus';

export interface SolarAnalysisResult {
  id: string;
  name: string;
  provinceId: string;
  provinceName: string;
  isDistrict: boolean;
  isNorthernCyprus: boolean;
  lon: number;
  lat: number;
  regionKey: GeoRegionKey;
  regionNameTr: string;
  regionNameEn: string;
  ghi: number; // kWh/m2/year
  pvout: number; // kWh/kWp/year
  sunshineHours: number; // hours/year
  elevation: number; // meters
  slopeDeg: number; // degrees
  slopeClass: SlopeClass;
  biome: BiomeType;
  cloudPenalty: number; // 0..1
  capacityFactor: number; // %
  scoreUtility: number; // 0..100
  scoreRooftop: number; // 0..100
  paybackUtility: number; // years
  paybackRooftop: number; // years
  verdictUtility: VerdictKey;
  verdictRooftop: VerdictKey;
  annualMwh1Mw: number; // MWh/yr for 1 MWp
  annualKwh10Kw: number; // kWh/yr for 10 kWp
  irrBaseUtility: number;
  slopeDeductionUtility: number;
  biomeDeductionUtility: number;
  irrBaseRooftop: number;
  slopeDeductionRooftop: number;
  advantagesTr: string[];
  advantagesEn: string[];
  constraintsTr: string[];
  constraintsEn: string[];
}

export const REGION_NAMES: Record<GeoRegionKey, { tr: string; en: string }> = {
  marmara: { tr: 'Marmara Bölgesi', en: 'Marmara Region' },
  aegean: { tr: 'Ege Bölgesi', en: 'Aegean Region' },
  mediterranean: { tr: 'Akdeniz Bölgesi', en: 'Mediterranean Region' },
  centralAnatolia: { tr: 'İç Anadolu Bölgesi', en: 'Central Anatolia' },
  blackSea: { tr: 'Karadeniz Bölgesi', en: 'Black Sea Region' },
  easternAnatolia: { tr: 'Doğu Anadolu Bölgesi', en: 'Eastern Anatolia' },
  southeasternAnatolia: { tr: 'Güneydoğu Anadolu', en: 'Southeastern Anatolia' },
  northernCyprus: { tr: 'Kuzey Kıbrıs', en: 'Northern Cyprus' },
};

// Approximate reference points across Turkiye & Northern Cyprus (GHI kWh/m2/yr, elevation m, cloudiness)
interface WeatherAnchor {
  lon: number;
  lat: number;
  ghi: number;
  sun: number;
  elev: number;
  slope: number;
  biome: BiomeType;
  region: GeoRegionKey;
}

const ANCHORS: WeatherAnchor[] = [
  // Central Anatolia
  { lon: 33.55, lat: 37.71, ghi: 1865, sun: 3040, elev: 1005, slope: 1.4, biome: 'steppe', region: 'centralAnatolia' }, // Karapınar
  { lon: 32.49, lat: 37.87, ghi: 1790, sun: 2920, elev: 1020, slope: 2.2, biome: 'steppe', region: 'centralAnatolia' }, // Konya
  { lon: 33.22, lat: 37.18, ghi: 1855, sun: 3010, elev: 1035, slope: 2.1, biome: 'steppe', region: 'centralAnatolia' }, // Karaman
  { lon: 34.68, lat: 37.97, ghi: 1825, sun: 2970, elev: 1230, slope: 3.5, biome: 'steppe', region: 'centralAnatolia' }, // Niğde
  { lon: 34.03, lat: 38.37, ghi: 1815, sun: 2950, elev: 980, slope: 1.8, biome: 'steppe', region: 'centralAnatolia' }, // Aksaray
  { lon: 35.48, lat: 38.73, ghi: 1745, sun: 2840, elev: 1060, slope: 4.2, biome: 'steppe', region: 'centralAnatolia' }, // Kayseri
  { lon: 32.85, lat: 39.92, ghi: 1625, sun: 2660, elev: 910, slope: 3.8, biome: 'steppe', region: 'centralAnatolia' }, // Ankara
  { lon: 30.52, lat: 39.77, ghi: 1595, sun: 2610, elev: 810, slope: 3.1, biome: 'steppe', region: 'centralAnatolia' }, // Eskişehir
  { lon: 37.01, lat: 39.75, ghi: 1640, sun: 2680, elev: 1285, slope: 6.8, biome: 'steppe', region: 'centralAnatolia' }, // Sivas
  { lon: 34.80, lat: 39.82, ghi: 1615, sun: 2640, elev: 1300, slope: 4.5, biome: 'steppe', region: 'centralAnatolia' }, // Yozgat

  // Southeastern Anatolia
  { lon: 38.79, lat: 37.16, ghi: 1935, sun: 3180, elev: 520, slope: 1.9, biome: 'semiAridPlain', region: 'southeasternAnatolia' }, // Şanlıurfa
  { lon: 37.38, lat: 37.06, ghi: 1875, sun: 3090, elev: 830, slope: 3.6, biome: 'semiAridPlain', region: 'southeasternAnatolia' }, // Gaziantep
  { lon: 40.73, lat: 37.31, ghi: 1915, sun: 3150, elev: 760, slope: 3.2, biome: 'semiAridPlain', region: 'southeasternAnatolia' }, // Mardin
  { lon: 40.23, lat: 37.91, ghi: 1835, sun: 3020, elev: 675, slope: 2.8, biome: 'semiAridPlain', region: 'southeasternAnatolia' }, // Diyarbakır
  { lon: 42.45, lat: 37.52, ghi: 1860, sun: 3040, elev: 920, slope: 9.4, biome: 'alpine', region: 'southeasternAnatolia' }, // Şırnak
  { lon: 38.28, lat: 37.76, ghi: 1865, sun: 3060, elev: 680, slope: 4.5, biome: 'semiAridPlain', region: 'southeasternAnatolia' }, // Adıyaman
  { lon: 41.13, lat: 37.89, ghi: 1855, sun: 3040, elev: 610, slope: 3.8, biome: 'semiAridPlain', region: 'southeasternAnatolia' }, // Batman

  // Mediterranean
  { lon: 30.71, lat: 36.89, ghi: 1825, sun: 3010, elev: 80, slope: 5.5, biome: 'medMaquis', region: 'mediterranean' }, // Antalya coast
  { lon: 30.05, lat: 37.05, ghi: 1875, sun: 3080, elev: 1050, slope: 2.6, biome: 'steppe', region: 'mediterranean' }, // Korkuteli / Elmalı
  { lon: 34.63, lat: 36.80, ghi: 1845, sun: 3040, elev: 120, slope: 5.2, biome: 'medMaquis', region: 'mediterranean' }, // Mersin
  { lon: 33.43, lat: 36.64, ghi: 1885, sun: 3095, elev: 420, slope: 4.1, biome: 'medMaquis', region: 'mediterranean' }, // Mut / Silifke upland
  { lon: 35.32, lat: 37.00, ghi: 1810, sun: 2980, elev: 55, slope: 2.0, biome: 'coastalDelta', region: 'mediterranean' }, // Adana / Çukurova
  { lon: 36.16, lat: 36.20, ghi: 1825, sun: 3000, elev: 190, slope: 6.2, biome: 'medMaquis', region: 'mediterranean' }, // Hatay
  { lon: 36.93, lat: 37.58, ghi: 1835, sun: 3015, elev: 650, slope: 6.9, biome: 'medMaquis', region: 'mediterranean' }, // Kahramanmaraş
  { lon: 30.28, lat: 37.72, ghi: 1810, sun: 2940, elev: 960, slope: 4.0, biome: 'steppe', region: 'mediterranean' }, // Burdur / Isparta

  // Aegean
  { lon: 27.14, lat: 38.42, ghi: 1735, sun: 2880, elev: 110, slope: 4.5, biome: 'aegeanOlive', region: 'aegean' }, // İzmir
  { lon: 27.84, lat: 37.84, ghi: 1775, sun: 2930, elev: 140, slope: 4.8, biome: 'aegeanOlive', region: 'aegean' }, // Aydın
  { lon: 29.09, lat: 37.78, ghi: 1785, sun: 2940, elev: 430, slope: 4.4, biome: 'aegeanOlive', region: 'aegean' }, // Denizli
  { lon: 28.36, lat: 37.21, ghi: 1795, sun: 2960, elev: 580, slope: 8.6, biome: 'medMaquis', region: 'aegean' }, // Muğla
  { lon: 30.54, lat: 38.75, ghi: 1690, sun: 2760, elev: 1030, slope: 3.1, biome: 'steppe', region: 'aegean' }, // Afyonkarahisar
  { lon: 29.98, lat: 39.42, ghi: 1595, sun: 2580, elev: 960, slope: 5.8, biome: 'aegeanOlive', region: 'aegean' }, // Kütahya

  // Marmara
  { lon: 28.97, lat: 41.02, ghi: 1425, sun: 2310, elev: 90, slope: 4.2, biome: 'coastalDelta', region: 'marmara' }, // İstanbul
  { lon: 28.15, lat: 41.15, ghi: 1465, sun: 2380, elev: 110, slope: 2.5, biome: 'steppe', region: 'marmara' }, // Silivri / Trakya
  { lon: 26.55, lat: 41.67, ghi: 1485, sun: 2420, elev: 85, slope: 2.1, biome: 'steppe', region: 'marmara' }, // Edirne
  { lon: 27.22, lat: 41.73, ghi: 1435, sun: 2330, elev: 240, slope: 5.8, biome: 'blackSeaForest', region: 'marmara' }, // Kırklareli
  { lon: 29.06, lat: 40.18, ghi: 1495, sun: 2450, elev: 280, slope: 6.1, biome: 'aegeanOlive', region: 'marmara' }, // Bursa
  { lon: 27.88, lat: 39.65, ghi: 1585, sun: 2610, elev: 210, slope: 4.4, biome: 'aegeanOlive', region: 'marmara' }, // Balıkesir
  { lon: 26.41, lat: 40.15, ghi: 1595, sun: 2630, elev: 140, slope: 5.0, biome: 'aegeanOlive', region: 'marmara' }, // Çanakkale

  // Black Sea (coastal & rain-shadowed inner valleys)
  { lon: 31.61, lat: 40.73, ghi: 1465, sun: 2320, elev: 880, slope: 8.6, biome: 'blackSeaForest', region: 'blackSea' }, // Bolu / Gerede
  { lon: 31.79, lat: 41.45, ghi: 1295, sun: 1980, elev: 290, slope: 12.8, biome: 'blackSeaForest', region: 'blackSea' }, // Zonguldak
  { lon: 33.78, lat: 41.38, ghi: 1355, sun: 2110, elev: 860, slope: 11.2, biome: 'blackSeaForest', region: 'blackSea' }, // Kastamonu
  { lon: 34.15, lat: 41.00, ghi: 1515, sun: 2430, elev: 860, slope: 7.4, biome: 'steppe', region: 'blackSea' }, // Tosya / Ilgaz south
  { lon: 36.33, lat: 41.29, ghi: 1340, sun: 2070, elev: 210, slope: 6.4, biome: 'blackSeaForest', region: 'blackSea' }, // Samsun
  { lon: 37.88, lat: 40.98, ghi: 1255, sun: 1890, elev: 440, slope: 13.5, biome: 'blackSeaForest', region: 'blackSea' }, // Ordu
  { lon: 39.72, lat: 41.00, ghi: 1215, sun: 1810, elev: 620, slope: 16.4, biome: 'blackSeaForest', region: 'blackSea' }, // Trabzon
  { lon: 40.52, lat: 41.02, ghi: 1165, sun: 1710, elev: 740, slope: 19.2, biome: 'blackSeaForest', region: 'blackSea' }, // Rize
  { lon: 41.82, lat: 41.18, ghi: 1245, sun: 1880, elev: 1150, slope: 18.6, biome: 'blackSeaForest', region: 'blackSea' }, // Artvin
  { lon: 35.83, lat: 40.65, ghi: 1525, sun: 2470, elev: 520, slope: 5.5, biome: 'steppe', region: 'blackSea' }, // Amasya
  { lon: 36.55, lat: 40.31, ghi: 1555, sun: 2510, elev: 650, slope: 6.2, biome: 'steppe', region: 'blackSea' }, // Tokat
  { lon: 39.48, lat: 40.46, ghi: 1575, sun: 2510, elev: 1240, slope: 11.8, biome: 'alpine', region: 'blackSea' }, // Gümüşhane (Harşit/Kelkit rain-shadow)
  { lon: 40.23, lat: 40.26, ghi: 1630, sun: 2590, elev: 1560, slope: 9.2, biome: 'alpine', region: 'blackSea' }, // Bayburt plateau

  // Eastern Anatolia
  { lon: 38.31, lat: 38.35, ghi: 1805, sun: 2940, elev: 980, slope: 4.8, biome: 'steppe', region: 'easternAnatolia' }, // Malatya
  { lon: 39.22, lat: 38.67, ghi: 1785, sun: 2910, elev: 1070, slope: 5.2, biome: 'steppe', region: 'easternAnatolia' }, // Elazığ
  { lon: 39.49, lat: 39.75, ghi: 1715, sun: 2790, elev: 1350, slope: 7.4, biome: 'alpine', region: 'easternAnatolia' }, // Erzincan
  { lon: 41.27, lat: 39.90, ghi: 1675, sun: 2710, elev: 1890, slope: 7.9, biome: 'alpine', region: 'easternAnatolia' }, // Erzurum
  { lon: 43.09, lat: 40.60, ghi: 1635, sun: 2630, elev: 1820, slope: 6.5, biome: 'alpine', region: 'easternAnatolia' }, // Kars
  { lon: 43.05, lat: 39.72, ghi: 1695, sun: 2740, elev: 1640, slope: 5.8, biome: 'alpine', region: 'easternAnatolia' }, // Ağrı
  { lon: 44.04, lat: 39.92, ghi: 1735, sun: 2820, elev: 865, slope: 3.1, biome: 'steppe', region: 'easternAnatolia' }, // Iğdır plain
  { lon: 43.38, lat: 38.50, ghi: 1825, sun: 2980, elev: 1740, slope: 6.2, biome: 'alpine', region: 'easternAnatolia' }, // Van
  { lon: 43.74, lat: 37.57, ghi: 1845, sun: 3000, elev: 1850, slope: 15.8, biome: 'alpine', region: 'easternAnatolia' }, // Hakkari

  // Northern Cyprus
  { lon: 33.36, lat: 35.19, ghi: 1965, sun: 3260, elev: 145, slope: 1.8, biome: 'mesaryaPlain', region: 'northernCyprus' }, // Lefkoşa
  { lon: 33.88, lat: 35.14, ghi: 1975, sun: 3280, elev: 45, slope: 1.5, biome: 'mesaryaPlain', region: 'northernCyprus' }, // Gazimağusa
  { lon: 34.04, lat: 35.38, ghi: 1945, sun: 3230, elev: 95, slope: 3.4, biome: 'mesaryaPlain', region: 'northernCyprus' }, // İskele
  { lon: 32.99, lat: 35.20, ghi: 1955, sun: 3240, elev: 75, slope: 2.1, biome: 'mesaryaPlain', region: 'northernCyprus' }, // Güzelyurt
  { lon: 33.32, lat: 35.33, ghi: 1875, sun: 3110, elev: 310, slope: 11.4, biome: 'medMaquis', region: 'northernCyprus' }, // Girne (Beşparmak slopes)
  { lon: 32.83, lat: 35.11, ghi: 1915, sun: 3170, elev: 190, slope: 6.8, biome: 'medMaquis', region: 'northernCyprus' }, // Lefke
];

// Province -> canonical GeoRegion mapping
const PROV_REGION_MAP: Record<string, GeoRegionKey> = {
  '01': 'mediterranean', '02': 'southeasternAnatolia', '03': 'aegean', '04': 'easternAnatolia',
  '05': 'blackSea', '06': 'centralAnatolia', '07': 'mediterranean', '08': 'blackSea',
  '09': 'aegean', '10': 'marmara', '11': 'marmara', '12': 'easternAnatolia',
  '13': 'easternAnatolia', '14': 'blackSea', '15': 'mediterranean', '16': 'marmara',
  '17': 'marmara', '18': 'centralAnatolia', '19': 'blackSea', '20': 'aegean',
  '21': 'southeasternAnatolia', '22': 'marmara', '23': 'easternAnatolia', '24': 'easternAnatolia',
  '25': 'easternAnatolia', '26': 'centralAnatolia', '27': 'southeasternAnatolia', '28': 'blackSea',
  '29': 'blackSea', '30': 'easternAnatolia', '31': 'mediterranean', '32': 'mediterranean',
  '33': 'mediterranean', '34': 'marmara', '35': 'aegean', '36': 'easternAnatolia',
  '37': 'blackSea', '38': 'centralAnatolia', '39': 'marmara', '40': 'centralAnatolia',
  '41': 'marmara', '42': 'centralAnatolia', '43': 'aegean', '44': 'easternAnatolia',
  '45': 'aegean', '46': 'mediterranean', '47': 'southeasternAnatolia', '48': 'aegean',
  '49': 'easternAnatolia', '50': 'centralAnatolia', '51': 'centralAnatolia', '52': 'blackSea',
  '53': 'blackSea', '54': 'marmara', '55': 'blackSea', '56': 'southeasternAnatolia',
  '57': 'blackSea', '58': 'centralAnatolia', '59': 'marmara', '60': 'blackSea',
  '61': 'blackSea', '62': 'easternAnatolia', '63': 'southeasternAnatolia', '64': 'aegean',
  '65': 'easternAnatolia', '66': 'centralAnatolia', '67': 'blackSea', '68': 'centralAnatolia',
  '69': 'blackSea', '70': 'centralAnatolia', '71': 'centralAnatolia', '72': 'southeasternAnatolia',
  '73': 'southeasternAnatolia', '74': 'blackSea', '75': 'easternAnatolia', '76': 'easternAnatolia',
  '77': 'marmara', '78': 'blackSea', '79': 'southeasternAnatolia', '80': 'mediterranean',
  '81': 'blackSea', 'NCY': 'northernCyprus',
};

// Manual district adjustments (slope, biome, ghiDelta), keyed by province id + district name
// so that same-named districts (e.g. Ereğli in Konya and Zonguldak) do not collide.
interface DistrictOverride {
  ghiDelta?: number;
  slope?: number;
  biome?: BiomeType;
  elev?: number;
}

const DISTRICT_OVERRIDES: Record<string, DistrictOverride> = {
  // Konya: Karapınar / Ereğli flat sun-bowl vs Taşkent / Hadim steep Taurus mountains
  '42:karapınar': { ghiDelta: 15, slope: 1.1, biome: 'steppe', elev: 995 },
  '42:ereğli': { ghiDelta: 10, slope: 1.6, biome: 'steppe', elev: 1045 },
  '42:emirgazi': { ghiDelta: 15, slope: 1.5, biome: 'steppe', elev: 1080 },
  '42:cihanbeyli': { ghiDelta: 15, slope: 1.3, biome: 'steppe', elev: 960 },
  '42:taşkent': { ghiDelta: -40, slope: 16.5, biome: 'medMaquis', elev: 1580 },
  '42:hadim': { ghiDelta: -35, slope: 15.2, biome: 'medMaquis', elev: 1520 },
  '42:derebucak': { ghiDelta: -45, slope: 14.8, biome: 'medMaquis', elev: 1340 },
  // Antalya: Korkuteli / Elmalı high upland plateaus vs steep forested Alanya / Kemer
  '07:korkuteli': { ghiDelta: 5, slope: 2.8, biome: 'steppe', elev: 1020 },
  '07:elmalı': { ghiDelta: 10, slope: 2.5, biome: 'steppe', elev: 1090 },
  '07:kemer': { ghiDelta: -35, slope: 16.2, biome: 'medMaquis', elev: 420 },
  '07:alanya': { ghiDelta: -15, slope: 13.8, biome: 'medMaquis', elev: 510 },
  // Niğde Bor & Kayseri İncesu solar basins
  '51:bor': { ghiDelta: 30, slope: 1.7, biome: 'steppe', elev: 1120 },
  '38:incesu': { ghiDelta: 25, slope: 2.2, biome: 'steppe', elev: 1085 },
  // İstanbul Silivri / Çatalca vs dense/hilly Bosphorus
  '34:silivri': { ghiDelta: 15, slope: 2.2, biome: 'steppe', elev: 75 },
  '34:çatalca': { ghiDelta: 15, slope: 4.5, biome: 'blackSeaForest', elev: 150 },
  '34:sarıyer': { ghiDelta: -45, slope: 10.5, biome: 'blackSeaForest', elev: 140 },
  '34:beykoz': { ghiDelta: -45, slope: 11.2, biome: 'blackSeaForest', elev: 160 },
  // Şanlıurfa Viranşehir / Ceylanpınar / Suruç flat plains
  '63:viranşehir': { ghiDelta: 15, slope: 1.2, biome: 'semiAridPlain', elev: 560 },
  '63:ceylanpınar': { ghiDelta: 20, slope: 0.9, biome: 'semiAridPlain', elev: 390 },
  '63:suruç': { ghiDelta: 15, slope: 1.3, biome: 'semiAridPlain', elev: 500 },
  // Van Erciş / Özalp vs steep Çatak / Bahçesaray
  '65:erciş': { ghiDelta: 25, slope: 3.1, biome: 'steppe', elev: 1750 },
  '65:özalp': { ghiDelta: 20, slope: 3.8, biome: 'steppe', elev: 1980 },
  '65:çatak': { ghiDelta: -55, slope: 19.5, biome: 'alpine', elev: 2150 },
  '65:bahçesaray': { ghiDelta: -60, slope: 21.0, biome: 'alpine', elev: 2240 },
  // Black Sea steep vs sheltered valleys
  '53:çamlıhemşin': { ghiDelta: -65, slope: 23.5, biome: 'blackSeaForest', elev: 1450 },
  '53:ikizdere': { ghiDelta: -55, slope: 22.0, biome: 'blackSeaForest', elev: 1380 },
  '37:tosya': { ghiDelta: 30, slope: 6.5, biome: 'steppe', elev: 850 },
  '05:merzifon': { ghiDelta: 45, slope: 3.2, biome: 'steppe', elev: 740 },
  '05:suluova': { ghiDelta: 40, slope: 2.4, biome: 'steppe', elev: 510 },
  // Northern Cyprus districts
  'NCY:lefkoşa': { ghiDelta: 20, slope: 1.5, biome: 'mesaryaPlain', elev: 140 },
  'NCY:gazimağusa': { ghiDelta: 25, slope: 1.3, biome: 'mesaryaPlain', elev: 35 },
  'NCY:güzelyurt': { ghiDelta: 15, slope: 1.8, biome: 'mesaryaPlain', elev: 70 },
  'NCY:iskele': { ghiDelta: 10, slope: 3.2, biome: 'mesaryaPlain', elev: 85 },
  'NCY:girne': { ghiDelta: -35, slope: 12.2, biome: 'medMaquis', elev: 340 },
  'NCY:lefke': { ghiDelta: -10, slope: 7.4, biome: 'medMaquis', elev: 210 },
};

function hashSeed(str: string): number {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return ((h >>> 0) % 1000) / 1000; // 0..1 deterministic micro-variation
}

function classifySlope(deg: number): SlopeClass {
  if (deg < 3.5) return 'flat';
  if (deg < 8.0) return 'gentle';
  if (deg < 14.0) return 'hilly';
  return 'steep';
}

function classifyVerdict(score: number): VerdictKey {
  if (score >= 82) return 'optimal';
  if (score >= 66) return 'suitable';
  if (score >= 50) return 'moderate';
  if (score >= 34) return 'marginal';
  return 'unsuitable';
}

export function analyzeLocation(params: {
  id: string;
  name: string;
  provinceId: string;
  provinceName: string;
  isDistrict: boolean;
  lon: number;
  lat: number;
}): SolarAnalysisResult {
  const { id, name, provinceId, provinceName, isDistrict, lon, lat } = params;
  const isNorthernCyprus = provinceId === 'NCY';
  const regionKey: GeoRegionKey = PROV_REGION_MAP[provinceId] || 'centralAnatolia';

  // Inverse-Distance Weighting across the reference points
  let wSum = 0;
  let ghiSum = 0;
  let sunSum = 0;
  let elevSum = 0;
  let slopeSum = 0;
  let bestAnchor = ANCHORS[0];
  let bestDist = Infinity;

  for (const a of ANCHORS) {
    // Prefer same macro-region anchors slightly when crossing mountain divides (Pontic/Taurus barrier!)
    const dLon = (lon - a.lon) * 0.85;
    const dLat = (lat - a.lat) * 1.15;
    let distSq = dLon * dLon + dLat * dLat;
    if (a.region !== regionKey) distSq *= 1.85;
    if (distSq < bestDist) {
      bestDist = distSq;
      bestAnchor = a;
    }
    const w = 1 / Math.pow(distSq + 0.04, 1.8);
    wSum += w;
    ghiSum += w * a.ghi;
    sunSum += w * a.sun;
    elevSum += w * a.elev;
    slopeSum += w * a.slope;
  }

  const micro = hashSeed(id + name);
  let ghi = ghiSum / wSum + (micro - 0.5) * 34;
  let sunshineHours = sunSum / wSum + (micro - 0.5) * 60;
  let elevation = Math.max(15, elevSum / wSum + (micro - 0.5) * 140);
  let slopeDeg = Math.max(0.8, slopeSum / wSum + (micro - 0.5) * 2.2);
  let biome: BiomeType = bestAnchor.biome;

  // Apply real-world notable district overrides
  const lowerName = name.toLocaleLowerCase('tr-TR');
  const ov = DISTRICT_OVERRIDES[`${provinceId}:${lowerName}`];
  if (ov) {
    if (ov.ghiDelta !== undefined) ghi += ov.ghiDelta;
    if (ov.slope !== undefined) slopeDeg = ov.slope;
    if (ov.biome !== undefined) biome = ov.biome;
    if (ov.elev !== undefined) elevation = ov.elev;
  }

  ghi = Math.round(Math.min(2050, Math.max(1130, ghi)));
  sunshineHours = Math.round(Math.min(3380, Math.max(1660, sunshineHours)));
  elevation = Math.round(elevation);
  slopeDeg = +slopeDeg.toFixed(1);

  // Physical PVOUT calculation:
  // Base performance ratio ~0.81; high elevation (>900m) reduces thermal derating (+3% boost), very hot low plains lose ~3% thermal efficiency.
  const tempBonus = elevation > 900 ? 1.032 : elevation < 250 && lat < 37.5 ? 0.968 : 1.0;
  const pvout = Math.round(ghi * 0.855 * tempBonus);
  const capacityFactor = +((pvout / 8760) * 100).toFixed(1);
  const annualMwh1Mw = pvout; // 1 MWp * pvout (kWh/kWp) / 1000 = pvout MWh
  const annualKwh10Kw = pvout * 10;

  // Cloudiness factor (normalized)
  const cloudPenalty = +Math.max(0.05, Math.min(0.95, 1 - (ghi - 1100) / 950)).toFixed(2);

  // Slope & Biome suitability penalties for Utility Ground-Mounted (1 MWp)
  const slopeClass = classifySlope(slopeDeg);
  const slopePenalty =
    slopeDeg < 3.5 ? 0 : slopeDeg < 8 ? (slopeDeg - 3.5) * 2.2 : slopeDeg < 14 ? 10 + (slopeDeg - 8) * 3.1 : 29 + (slopeDeg - 14) * 2.5;

  const biomePenaltyMap: Record<BiomeType, number> = {
    steppe: 0,
    semiAridPlain: 0,
    mesaryaPlain: 1,
    coastalDelta: 8, // prime arable farmland
    aegeanOlive: 7, // olive groves & mixed terrain
    medMaquis: 9, // pine forest / tourism coast
    alpine: 10, // winter snow / access
    blackSeaForest: 20, // dense protected forest & cloud cover
  };
  const biomePenalty = biomePenaltyMap[biome] ?? 5;

  // Irradiance core score (1130 -> 20, 2000 -> 100)
  const irrScore = ((ghi - 1120) / 880) * 78 + 22;

  const scoreUtility = Math.round(Math.max(14, Math.min(99, irrScore - slopePenalty * 0.45 - biomePenalty * 0.48)));
  // Rooftop ignores ground slope & forest clearing, depends primarily on PVOUT + grid tariffs
  const scoreRooftop = Math.round(Math.max(26, Math.min(98, irrScore * 0.92 + 8 - slopePenalty * 0.08)));

  // Realistic simple payback periods (years)
  // Utility ~700k EUR/MWp; Rooftop ~900 EUR/kWp; scaled inversely with PVOUT and terrain cost
  const terrainCostMult = 1 + slopeDeg * 0.015;
  const paybackUtility = +Math.max(3.4, Math.min(9.6, (7150 / pvout) * terrainCostMult)).toFixed(1);
  const paybackRooftop = +Math.max(3.8, Math.min(9.4, 7800 / pvout)).toFixed(1);

  const verdictUtility = classifyVerdict(scoreUtility);
  const verdictRooftop = classifyVerdict(scoreRooftop);

  // Build authentic domain-grounded pros & constraints
  const advantagesTr: string[] = [];
  const advantagesEn: string[] = [];
  const constraintsTr: string[] = [];
  const constraintsEn: string[] = [];

  if (ghi >= 1780) {
    advantagesTr.push(`Yıllık ${ghi.toLocaleString('tr-TR')} kWh/m² yüksek güneş ışınımı ve ${sunshineHours.toLocaleString('tr-TR')} saat güneşlenme.`);
    advantagesEn.push(`High ${ghi.toLocaleString('en-US')} kWh/m² annual irradiance with ${sunshineHours.toLocaleString('en-US')} sunshine hours.`);
  } else if (ghi >= 1560) {
    advantagesTr.push(`Yıllık ${ghi.toLocaleString('tr-TR')} kWh/m² dengeli ışınım ile ticari ve öz tüketim projeleri için elverişli.`);
    advantagesEn.push(`Solid ${ghi.toLocaleString('en-US')} kWh/m² irradiance suitable for commercial and self-consumption PV.`);
  } else {
    constraintsTr.push(`Yıllık ${ghi.toLocaleString('tr-TR')} kWh/m² düşük ışınım ve yüksek yıllık bulutluluk oranı.`);
    constraintsEn.push(`Modest ${ghi.toLocaleString('en-US')} kWh/m² irradiance due to frequent cloud cover.`);
  }

  if (elevation >= 900 && ghi >= 1650) {
    advantagesTr.push(`${elevation} m rakım sayesinde serin ortam havası, yaz aylarında panel sıcaklık kaybını azaltır.`);
    advantagesEn.push(`At ${elevation} m elevation, cooler ambient air minimizes summer thermal efficiency losses.`);
  }

  if (slopeDeg < 3.8) {
    advantagesTr.push(`Düşük arazi eğimi (${slopeDeg}°) hafriyat ve montaj maliyetini minimumda tutar.`);
    advantagesEn.push(`Gentle terrain slope (${slopeDeg}°) minimizes grading and mounting structure costs.`);
  } else if (slopeDeg >= 12) {
    constraintsTr.push(`Dik yamaç eğimi (${slopeDeg}°) arazi tipi büyük santrallerde kurulum maliyetini ve gölgelenmeyi artırır.`);
    constraintsEn.push(`Steep terrain (${slopeDeg}°) raises civil works cost and inter-row shading for utility arrays.`);
  }

  if (biome === 'steppe' || biome === 'semiAridPlain' || biome === 'mesaryaPlain') {
    advantagesTr.push('Marjinal bozkır / yarı kurak arazi örtüsü tarım ve orman alanlarıyla çakışmayı azaltır.');
    advantagesEn.push('Semi-arid / steppe land cover reduces conflict with prime cropland or dense forestry.');
  } else if (biome === 'blackSeaForest') {
    constraintsTr.push('Yoğun orman örtüsü ve orman tahsis kısıtları nedeniyle geniş arazi GES yerine çatı uygulamaları tercih edilmelidir.');
    constraintsEn.push('Dense forest canopy and conservation rules favor rooftop PV over ground-mounted farms.');
  } else if (biome === 'coastalDelta' || biome === 'aegeanOlive') {
    constraintsTr.push('Birinci sınıf tarım / zeytinlik alanları nedeniyle marjinal araziler ve sanayi çatıları öne çıkar.');
    constraintsEn.push('High-value agricultural and olive corridors favor marginal plots and industrial rooftops.');
  } else if (biome === 'medMaquis') {
    constraintsTr.push('Kıyı turizmi ve kızılçam orman alanları arazi tahsisini sınırlar; iç yamaçlar ve çatılar uygundur.');
    constraintsEn.push('Coastal zoning and pine forests limit large flat tracts; inland benches and rooftops perform well.');
  } else if (biome === 'alpine') {
    constraintsTr.push('Kış dönemi kar yükü ve yüksek rüzgar nedeniyle konstrüksiyon açısı ve taşıyıcı sistem güçlendirilmelidir.');
    constraintsEn.push('Winter snow loads require steeper tilt angles and reinforced structural racking.');
  }

  if (constraintsTr.length === 0) {
    constraintsTr.push('Şebeke trafo kapasitesi ve ÇED/tarım dışı marjinal arazi izni kurulum öncesi doğrulanmalıdır.');
    constraintsEn.push('Verify local substation transformer capacity and non-arable land permitting prior to construction.');
  }

  return {
    id,
    name,
    provinceId,
    provinceName,
    isDistrict,
    isNorthernCyprus,
    lon,
    lat,
    regionKey,
    regionNameTr: REGION_NAMES[regionKey].tr,
    regionNameEn: REGION_NAMES[regionKey].en,
    ghi,
    pvout,
    sunshineHours,
    elevation,
    slopeDeg,
    slopeClass,
    biome,
    cloudPenalty,
    capacityFactor,
    scoreUtility,
    scoreRooftop,
    paybackUtility,
    paybackRooftop,
    verdictUtility,
    verdictRooftop,
    annualMwh1Mw,
    annualKwh10Kw,
    irrBaseUtility: +irrScore.toFixed(1),
    slopeDeductionUtility: +(slopePenalty * 0.45).toFixed(1),
    biomeDeductionUtility: +(biomePenalty * 0.48).toFixed(1),
    irrBaseRooftop: +(irrScore * 0.92 + 8).toFixed(1),
    slopeDeductionRooftop: +(slopePenalty * 0.08).toFixed(1),
    advantagesTr,
    advantagesEn,
    constraintsTr,
    constraintsEn,
  };
}

export function getActiveScore(item: SolarAnalysisResult, scale: InstallScale): number {
  return scale === 'utility' ? item.scoreUtility : item.scoreRooftop;
}

export function getActiveVerdict(item: SolarAnalysisResult, scale: InstallScale): VerdictKey {
  return scale === 'utility' ? item.verdictUtility : item.verdictRooftop;
}

export function getActivePayback(item: SolarAnalysisResult, scale: InstallScale): number {
  return scale === 'utility' ? item.paybackUtility : item.paybackRooftop;
}

// Color ramp: green (suitable) -> neutral stone (moderate) -> red (inefficient), no yellow
export function getFeasibilityColor(score: number): string {
  if (score >= 82) return '#1B6B45'; // Deep Forest Green (Optimal)
  if (score >= 66) return '#4B8B63'; // Moss Green (Suitable)
  if (score >= 50) return '#9B998E'; // Neutral Stone (Moderate)
  if (score >= 34) return '#C2594B'; // Muted Crimson (Marginal)
  return '#982727'; // Deep Brick Red (Low Viability)
}

export function getIrradianceColor(ghi: number): string {
  if (ghi >= 1880) return '#1B6B45';
  if (ghi >= 1760) return '#3E7F57';
  if (ghi >= 1640) return '#679B79';
  if (ghi >= 1500) return '#9B998E';
  if (ghi >= 1360) return '#C2594B';
  return '#982727';
}

export function getPaybackColor(years: number): string {
  if (years <= 4.3) return '#1B6B45';
  if (years <= 5.0) return '#4B8B63';
  if (years <= 5.8) return '#9B998E';
  if (years <= 6.8) return '#C2594B';
  return '#982727';
}

export function getBiomeColor(biome: BiomeType): string {
  switch (biome) {
    case 'blackSeaForest':
      return '#2F5E46';
    case 'medMaquis':
      return '#5D7D53';
    case 'aegeanOlive':
      return '#7B8F63';
    case 'steppe':
      return '#B7AF9C';
    case 'semiAridPlain':
      return '#C4AE97';
    case 'mesaryaPlain':
      return '#C7B29A';
    case 'alpine':
      return '#9E9C94';
    case 'coastalDelta':
      return '#859D73';
  }
}

export function getVerdictBadgeStyle(verdict: VerdictKey): { bg: string; text: string; dot: string } {
  switch (verdict) {
    case 'optimal':
      return {
        bg: 'bg-emerald-950/10 border-emerald-900/30 dark:bg-emerald-950/55 dark:border-emerald-700/40',
        text: 'text-emerald-900 dark:text-emerald-300',
        dot: '#1B6B45',
      };
    case 'suitable':
      return {
        bg: 'bg-emerald-800/10 border-emerald-800/25 dark:bg-emerald-900/40 dark:border-emerald-700/35',
        text: 'text-emerald-800 dark:text-emerald-300',
        dot: '#4B8B63',
      };
    case 'moderate':
      return {
        bg: 'bg-stone-500/10 border-stone-500/25 dark:bg-stone-800/65 dark:border-stone-600/40',
        text: 'text-stone-700 dark:text-stone-300',
        dot: '#7D7B70',
      };
    case 'marginal':
      return {
        bg: 'bg-red-800/10 border-red-800/25 dark:bg-red-950/45 dark:border-red-700/35',
        text: 'text-red-800 dark:text-red-300',
        dot: '#C2594B',
      };
    case 'unsuitable':
      return {
        bg: 'bg-red-950/10 border-red-900/30 dark:bg-red-950/65 dark:border-red-700/45',
        text: 'text-red-900 dark:text-red-300',
        dot: '#982727',
      };
  }
}

export function formatBiomeLabel(biome: BiomeType, lang: Lang): string {
  const tr: Record<BiomeType, string> = {
    steppe: 'Bozkır ve Yarı Kurak Plato',
    blackSeaForest: 'Karadeniz Nemli Ormanı',
    medMaquis: 'Akdeniz Maki ve Kızılçam',
    aegeanOlive: 'Ege Zeytinlik ve Maki',
    alpine: 'Yüksek Dağlık ve Alpin Çayır',
    semiAridPlain: 'Yarı Kurak Güneydoğu Ovası',
    mesaryaPlain: 'Mesarya Yarı Kurak Ovası',
    coastalDelta: 'Kıyı Alüvyal Deltası',
  };
  const en: Record<BiomeType, string> = {
    steppe: 'Anatolian Steppe & Plateau',
    blackSeaForest: 'Black Sea Temperate Forest',
    medMaquis: 'Mediterranean Maquis & Pine',
    aegeanOlive: 'Aegean Olive & Maquis Belt',
    alpine: 'Alpine Highland & Meadow',
    semiAridPlain: 'Southeastern Semi-Arid Plain',
    mesaryaPlain: 'Mesaoria Semi-Arid Plain',
    coastalDelta: 'Coastal Alluvial Delta',
  };
  return lang === 'tr' ? tr[biome] : en[biome];
}
