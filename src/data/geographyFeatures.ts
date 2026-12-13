import type { Lang } from '../i18n/translations';

export type BiomeType =
  | 'blackSeaForest'
  | 'medMaquis'
  | 'aegeanOlive'
  | 'steppe'
  | 'alpine'
  | 'semiAridPlain'
  | 'mesaryaPlain'
  | 'coastalDelta';

export interface MountainRidge {
  id: string;
  nameTr: string;
  nameEn: string;
  minZoom: number;
  coords: [number, number][]; // [lon, lat]
  widthClass: 'major' | 'secondary';
}

export interface PeakMarker {
  id: string;
  nameTr: string;
  nameEn: string;
  elevation: number; // meters
  lon: number;
  lat: number;
  minZoom: number;
}

export interface VegetationZone {
  id: string;
  biome: BiomeType;
  labelTr: string;
  labelEn: string;
  // Polygon ring [lon, lat]
  ring: [number, number][];
}

export interface ExtraRiver {
  id: string;
  nameTr: string;
  nameEn: string;
  scalerank: number;
  coords: [number, number][];
}

// Major real mountain ridges of Turkiye & Northern Cyprus (coordinates in WGS84 [lon, lat])
export const MOUNTAIN_RIDGES: MountainRidge[] = [
  {
    id: 'ridge-kackar',
    nameTr: 'Kaçkar ve Doğu Karadeniz Dağları',
    nameEn: 'Kaçkar & Eastern Pontic Range',
    minZoom: 1.4,
    widthClass: 'major',
    coords: [
      [38.2, 40.42],
      [39.1, 40.58],
      [40.0, 40.68],
      [40.95, 40.82],
      [41.7, 41.05],
      [42.25, 41.22],
    ],
  },
  {
    id: 'ridge-canik-kure',
    nameTr: 'Küre ve Canik Dağları',
    nameEn: 'Küre & Canik Mountains',
    minZoom: 1.8,
    widthClass: 'secondary',
    coords: [
      [32.4, 41.45],
      [33.5, 41.65],
      [34.6, 41.55],
      [35.8, 41.05],
      [37.0, 40.78],
      [38.0, 40.55],
    ],
  },
  {
    id: 'ridge-bolu-ilgaz',
    nameTr: 'Köroğlu ve Ilgaz Dağları',
    nameEn: 'Köroğlu & Ilgaz Range',
    minZoom: 2.0,
    widthClass: 'secondary',
    coords: [
      [30.9, 40.58],
      [31.8, 40.72],
      [32.9, 40.92],
      [33.8, 41.06],
      [34.6, 41.02],
    ],
  },
  {
    id: 'ridge-west-taurus',
    nameTr: 'Batı Toroslar (Bey Dağları)',
    nameEn: 'Western Taurus Mountains',
    minZoom: 1.4,
    widthClass: 'major',
    coords: [
      [29.1, 36.75],
      [29.85, 36.58],
      [30.28, 36.85],
      [30.72, 37.35],
      [31.45, 37.18],
      [32.1, 36.92],
    ],
  },
  {
    id: 'ridge-central-taurus',
    nameTr: 'Orta Toroslar ve Bolkar Dağları',
    nameEn: 'Central Taurus & Bolkar Range',
    minZoom: 1.4,
    widthClass: 'major',
    coords: [
      [32.1, 36.92],
      [33.0, 36.82],
      [33.9, 37.08],
      [34.55, 37.38],
      [35.22, 37.82],
      [36.05, 38.18],
    ],
  },
  {
    id: 'ridge-southeast-taurus',
    nameTr: 'Güneydoğu Torosları',
    nameEn: 'Southeastern Taurus Mountains',
    minZoom: 1.6,
    widthClass: 'major',
    coords: [
      [37.2, 38.12],
      [38.3, 38.28],
      [39.5, 38.45],
      [40.8, 38.48],
      [41.9, 38.28],
      [43.1, 37.82],
      [44.1, 37.55],
    ],
  },
  {
    id: 'ridge-nur',
    nameTr: 'Nur (Amanos) Dağları',
    nameEn: 'Nur (Amanos) Mountains',
    minZoom: 2.0,
    widthClass: 'secondary',
    coords: [
      [35.95, 36.28],
      [36.18, 36.68],
      [36.35, 37.05],
      [36.55, 37.45],
    ],
  },
  {
    id: 'ridge-munzur',
    nameTr: 'Munzur ve Mercan Dağları',
    nameEn: 'Munzur Mountains',
    minZoom: 1.8,
    widthClass: 'major',
    coords: [
      [38.8, 39.25],
      [39.4, 39.42],
      [39.95, 39.55],
      [40.6, 39.48],
    ],
  },
  {
    id: 'ridge-aras',
    nameTr: 'Palandöken ve Aras Dağları',
    nameEn: 'Palandöken & Aras Range',
    minZoom: 1.8,
    widthClass: 'major',
    coords: [
      [41.1, 39.78],
      [41.9, 39.85],
      [42.8, 39.78],
      [43.8, 39.72],
      [44.3, 39.68],
    ],
  },
  {
    id: 'ridge-kaz',
    nameTr: 'Kaz Dağları',
    nameEn: 'Kaz (Ida) Mountains',
    minZoom: 2.1,
    widthClass: 'secondary',
    coords: [
      [26.55, 39.62],
      [26.95, 39.72],
      [27.45, 39.78],
    ],
  },
  {
    id: 'ridge-uludag',
    nameTr: 'Uludağ Kütlesi',
    nameEn: 'Uludağ Massif',
    minZoom: 2.2,
    widthClass: 'secondary',
    coords: [
      [28.95, 40.12],
      [29.22, 40.07],
      [29.55, 40.03],
    ],
  },
  {
    id: 'ridge-yildiz',
    nameTr: 'Yıldız (Istranca) Dağları',
    nameEn: 'Yıldız (Strandzha) Mountains',
    minZoom: 2.2,
    widthClass: 'secondary',
    coords: [
      [27.15, 41.95],
      [27.62, 41.78],
      [28.05, 41.52],
    ],
  },
  {
    id: 'ridge-aydin-mentese',
    nameTr: 'Bozdağlar ve Aydın Dağları',
    nameEn: 'Bozdağlar & Aydın Mountains',
    minZoom: 2.2,
    widthClass: 'secondary',
    coords: [
      [27.45, 38.35],
      [28.15, 38.32],
      [28.75, 38.18],
    ],
  },
  {
    id: 'ridge-besparmak',
    nameTr: 'Beşparmak Dağları',
    nameEn: 'Kyrenia (Beşparmak) Range',
    minZoom: 2.0,
    widthClass: 'secondary',
    coords: [
      [32.98, 35.33],
      [33.32, 35.30],
      [33.65, 35.34],
      [33.95, 35.42],
    ],
  },
];

// Authentic elevation peaks (real coordinates & meters)
export const ANATOLIAN_PEAKS: PeakMarker[] = [
  { id: 'pk-agri', nameTr: 'Ağrı Dağı', nameEn: 'Mount Ararat', elevation: 5137, lon: 44.298, lat: 39.702, minZoom: 1.0 },
  { id: 'pk-cilo', nameTr: 'Uludoruk (Cilo)', nameEn: 'Mount Cilo', elevation: 4135, lon: 44.004, lat: 37.492, minZoom: 1.6 },
  { id: 'pk-suphan', nameTr: 'Süphan Dağı', nameEn: 'Mount Süphan', elevation: 4058, lon: 42.834, lat: 38.931, minZoom: 1.6 },
  { id: 'pk-kackar', nameTr: 'Kaçkar Dağı', nameEn: 'Kaçkar Peak', elevation: 3937, lon: 41.161, lat: 40.836, minZoom: 1.0 },
  { id: 'pk-erciyes', nameTr: 'Erciyes Dağı', nameEn: 'Mount Erciyes', elevation: 3917, lon: 35.448, lat: 38.531, minZoom: 1.0 },
  { id: 'pk-kizilkaya', nameTr: 'Kızılkaya (Aladağlar)', nameEn: 'Kızılkaya Peak', elevation: 3767, lon: 35.146, lat: 37.783, minZoom: 2.2 },
  { id: 'pk-demirkazik', nameTr: 'Demirkazık', nameEn: 'Demirkazık Peak', elevation: 3756, lon: 35.156, lat: 37.813, minZoom: 2.5 },
  { id: 'pk-medetsiz', nameTr: 'Medetsiz (Bolkar)', nameEn: 'Medetsiz Peak', elevation: 3524, lon: 34.633, lat: 37.392, minZoom: 2.2 },
  { id: 'pk-hasan', nameTr: 'Hasan Dağı', nameEn: 'Mount Hasan', elevation: 3268, lon: 34.165, lat: 38.127, minZoom: 1.9 },
  { id: 'pk-palandoken', nameTr: 'Palandöken (Ejder)', nameEn: 'Palandöken Peak', elevation: 3176, lon: 41.281, lat: 39.811, minZoom: 2.0 },
  { id: 'pk-kizlar', nameTr: 'Kızlar Sivrisi', nameEn: 'Kızlar Sivrisi', elevation: 3070, lon: 30.104, lat: 36.594, minZoom: 1.9 },
  { id: 'pk-nemrut-van', nameTr: 'Nemrut Krateri', nameEn: 'Mount Nemrut', elevation: 2948, lon: 42.241, lat: 38.618, minZoom: 2.4 },
  { id: 'pk-ilgaz', nameTr: 'Büyükhacet (Ilgaz)', nameEn: 'Ilgaz Peak', elevation: 2587, lon: 33.861, lat: 41.097, minZoom: 2.3 },
  { id: 'pk-uludag', nameTr: 'Uludağ', nameEn: 'Mount Uludağ', elevation: 2543, lon: 29.221, lat: 40.071, minZoom: 1.5 },
  { id: 'pk-honaz', nameTr: 'Honaz Dağı', nameEn: 'Mount Honaz', elevation: 2571, lon: 29.288, lat: 37.676, minZoom: 2.5 },
  { id: 'pk-bozdag', nameTr: 'Bozdağ', nameEn: 'Mount Bozdağ', elevation: 2159, lon: 28.105, lat: 38.348, minZoom: 2.6 },
  { id: 'pk-kaz', nameTr: 'Kaz Dağı', nameEn: 'Mount Ida', elevation: 1774, lon: 26.835, lat: 39.708, minZoom: 2.2 },
  { id: 'pk-selvili', nameTr: 'Selvili Tepe', nameEn: 'Selvili Tepe', elevation: 1023, lon: 33.164, lat: 35.318, minZoom: 1.8 },
];

// Real biome/vegetation regions across Turkiye & Northern Cyprus
export const VEGETATION_ZONES: VegetationZone[] = [
  {
    id: 'veg-blacksea-east',
    biome: 'blackSeaForest',
    labelTr: 'Doğu Karadeniz Ladin & Kayın Ormanları',
    labelEn: 'Eastern Pontic Spruce & Beech Forest',
    ring: [
      [36.5, 41.2], [38.2, 40.98], [40.2, 41.02], [41.55, 41.52], [42.0, 41.15],
      [41.4, 40.7], [39.6, 40.48], [37.4, 40.65], [36.2, 40.95], [36.5, 41.2],
    ],
  },
  {
    id: 'veg-blacksea-west',
    biome: 'blackSeaForest',
    labelTr: 'Batı Karadeniz Nemli Orman Kuşağı',
    labelEn: 'Western Black Sea Broadleaf & Conifer Forest',
    ring: [
      [29.8, 41.15], [31.5, 41.32], [33.5, 41.95], [35.2, 42.02], [36.1, 41.55],
      [35.4, 40.95], [33.6, 40.82], [31.6, 40.62], [30.1, 40.72], [29.8, 41.15],
    ],
  },
  {
    id: 'veg-istranca',
    biome: 'blackSeaForest',
    labelTr: 'Istranca Meşe ve Kayın Ormanları',
    labelEn: 'Strandzha Oak & Beech Forest',
    ring: [
      [27.0, 41.98], [28.02, 41.96], [28.4, 41.42], [27.7, 41.38], [27.1, 41.68], [27.0, 41.98],
    ],
  },
  {
    id: 'veg-med-taurus',
    biome: 'medMaquis',
    labelTr: 'Toros Kızılçam, Sedir ve Maki Kuşağı',
    labelEn: 'Taurus Red Pine, Cedar & Maquis',
    ring: [
      [28.1, 36.75], [29.8, 36.45], [31.8, 36.78], [33.7, 36.45], [35.6, 36.82],
      [36.2, 36.3], [35.8, 37.35], [34.2, 37.45], [32.1, 37.35], [30.1, 37.15],
      [28.5, 37.12], [28.1, 36.75],
    ],
  },
  {
    id: 'veg-aegean-olive',
    biome: 'aegeanOlive',
    labelTr: 'Ege Zeytinlik ve Akdeniz Makisi',
    labelEn: 'Aegean Olive Groves & Maquis',
    ring: [
      [26.3, 39.65], [27.4, 39.82], [28.2, 39.15], [28.4, 38.05], [27.9, 37.1],
      [27.2, 37.18], [26.8, 38.18], [26.4, 38.9], [26.3, 39.65],
    ],
  },
  {
    id: 'veg-central-steppe',
    biome: 'steppe',
    labelTr: 'İç Anadolu Bozkır ve Tuz Gölü Platosu',
    labelEn: 'Central Anatolian Steppe Plateau',
    ring: [
      [31.2, 39.6], [33.5, 39.8], [35.4, 39.2], [35.2, 38.1], [34.2, 37.55],
      [32.5, 37.45], [31.4, 38.2], [31.2, 39.6],
    ],
  },
  {
    id: 'veg-se-plain',
    biome: 'semiAridPlain',
    labelTr: 'Güneydoğu Yarı Kurak Ova ve Bozkır',
    labelEn: 'Southeastern Semi-Arid Plain',
    ring: [
      [37.1, 37.25], [38.9, 37.48], [40.8, 37.55], [41.9, 37.35], [41.6, 36.98],
      [39.8, 36.78], [38.0, 36.72], [37.1, 37.25],
    ],
  },
  {
    id: 'veg-east-alpine',
    biome: 'alpine',
    labelTr: 'Doğu Anadolu Yüksek Yayla ve Dağ Çayırları',
    labelEn: 'Eastern Anatolian Alpine Highland',
    ring: [
      [40.4, 40.3], [42.6, 40.95], [44.4, 40.05], [44.3, 37.65], [42.5, 38.15],
      [40.8, 38.75], [39.6, 39.55], [40.4, 40.3],
    ],
  },
  {
    id: 'veg-ncy-besparmak',
    biome: 'medMaquis',
    labelTr: 'Beşparmak Çam ve Maki Kuşağı',
    labelEn: 'Kyrenia Pine & Maquis Belt',
    ring: [
      [32.92, 35.35], [33.45, 35.34], [34.15, 35.52], [34.55, 35.68], [34.4, 35.56],
      [33.8, 35.32], [33.2, 35.28], [32.92, 35.35],
    ],
  },
  {
    id: 'veg-ncy-mesarya',
    biome: 'mesaryaPlain',
    labelTr: 'Mesarya Yarı Kurak Ovası',
    labelEn: 'Mesaoria Semi-Arid Plain',
    ring: [
      [32.92, 35.22], [33.42, 35.25], [33.95, 35.22], [33.9, 35.06], [33.35, 35.12],
      [32.92, 35.14], [32.92, 35.22],
    ],
  },
];

// Supplemental important rivers that Natural Earth 10m omits or splits
export const SUPPLEMENTAL_RIVERS: ExtraRiver[] = [
  {
    id: 'riv-kizilirmak-main',
    nameTr: 'Kızılırmak',
    nameEn: 'Kızılırmak River',
    scalerank: 3,
    coords: [
      [38.1, 39.85], [37.02, 39.72], [35.8, 39.25], [34.95, 38.82],
      [34.35, 38.95], [33.65, 39.42], [33.55, 40.15], [34.25, 40.82],
      [34.9, 41.15], [35.48, 41.32], [35.95, 41.73],
    ],
  },
  {
    id: 'riv-firat-main',
    nameTr: 'Fırat Nehri',
    nameEn: 'Euphrates River',
    scalerank: 2,
    coords: [
      [39.8, 39.65], [39.15, 39.45], [38.52, 39.15], [38.72, 38.75],
      [38.85, 38.25], [38.45, 37.65], [37.98, 37.05], [38.02, 36.82],
    ],
  },
  {
    id: 'riv-dicle-main',
    nameTr: 'Dicle Nehri',
    nameEn: 'Tigris River',
    scalerank: 2,
    coords: [
      [39.75, 38.42], [40.22, 37.92], [40.82, 37.78], [41.42, 37.71],
      [41.95, 37.45], [42.22, 37.15],
    ],
  },
  {
    id: 'riv-yesilirmak',
    nameTr: 'Yeşilırmak',
    nameEn: 'Yeşilırmak River',
    scalerank: 4,
    coords: [
      [37.9, 40.05], [36.8, 40.32], [35.85, 40.65], [36.25, 40.88],
      [36.68, 41.22], [36.65, 41.38],
    ],
  },
  {
    id: 'riv-bmenderes',
    nameTr: 'Büyük Menderes',
    nameEn: 'Büyük Menderes River',
    scalerank: 4,
    coords: [
      [30.15, 38.08], [29.45, 38.02], [28.75, 37.92], [28.05, 37.84],
      [27.45, 37.65], [27.2, 37.52],
    ],
  },
  {
    id: 'riv-gediz',
    nameTr: 'Gediz Nehri',
    nameEn: 'Gediz River',
    scalerank: 5,
    coords: [
      [29.55, 38.95], [28.85, 38.68], [28.15, 38.52], [27.45, 38.62], [26.85, 38.58],
    ],
  },
  {
    id: 'riv-seyhan',
    nameTr: 'Seyhan Nehri',
    nameEn: 'Seyhan River',
    scalerank: 4,
    coords: [
      [35.95, 38.12], [35.55, 37.62], [35.32, 37.02], [35.02, 36.74],
    ],
  },
  {
    id: 'riv-ceyhan',
    nameTr: 'Ceyhan Nehri',
    nameEn: 'Ceyhan River',
    scalerank: 4,
    coords: [
      [37.15, 38.22], [36.82, 37.68], [36.25, 37.25], [35.82, 36.98], [35.56, 36.58],
    ],
  },
  {
    id: 'riv-goksu',
    nameTr: 'Göksu Nehri',
    nameEn: 'Göksu River',
    scalerank: 5,
    coords: [
      [32.55, 36.95], [33.25, 36.68], [33.65, 36.45], [34.04, 36.28],
    ],
  },
  {
    id: 'riv-coruh',
    nameTr: 'Çoruh Nehri',
    nameEn: 'Çoruh River',
    scalerank: 4,
    coords: [
      [40.22, 40.25], [40.95, 40.48], [41.52, 40.82], [41.82, 41.18], [41.58, 41.62],
    ],
  },
  {
    id: 'riv-kanlidere',
    nameTr: 'Kanlıdere',
    nameEn: 'Pedieos River',
    scalerank: 6,
    coords: [
      [33.15, 35.05], [33.36, 35.18], [33.62, 35.19], [33.89, 35.15],
    ],
  },
];

const RIVER_NAMES_TR: Record<string, string> = {
  Murat: 'Murat Nehri',
  Karasu: 'Karasu (Fırat)',
  Kelkit: 'Kelkit Çayı',
  Sakarya: 'Sakarya Nehri',
  Simav: 'Simav Çayı',
  Kizil: 'Kızılırmak',
  Yesil: 'Yeşilırmak',
  Aras: 'Aras Nehri',
  Kura: 'Kura Nehri',
  Tundzha: 'Tunca Nehri',
  Maritsa: 'Meriç Nehri',
  Evros: 'Meriç Nehri',
  Euphrates: 'Fırat Nehri',
  Firat: 'Fırat Nehri',
  Tigris: 'Dicle Nehri',
  Seyhan: 'Seyhan Nehri',
  Ceyhan: 'Ceyhan Nehri',
  Orontes: 'Asi Nehri',
  Akhurian: 'Arpaçay',
  Coruh: 'Çoruh Nehri',
  Porsuk: 'Porsuk Çayı',
  Goksu: 'Göksu Nehri',
  'Goksu (northern branch)': 'Göksu Nehri',
  Carsamba: 'Çarşamba Çayı',
  Fliyos: 'Filyos Çayı',
  Ergene: 'Ergene Nehri',
  Susurluk: 'Susurluk Çayı',
};

const LAKE_NAMES_TR: Record<string, string> = {
  'Lake Van': 'Van Gölü',
  'Lake Tuz': 'Tuz Gölü',
  'Beyşehir': 'Beyşehir Gölü',
  'Eğirdir': 'Eğirdir Gölü',
  'Ataturk Barajt': 'Atatürk Barajı',
  'Keban Baraji': 'Keban Barajı',
};

const LAKE_NAMES_EN: Record<string, string> = {
  'Lake Van': 'Lake Van',
  'Lake Tuz': 'Lake Tuz',
  'Beyşehir': 'Lake Beyşehir',
  'Eğirdir': 'Lake Eğirdir',
  'Ataturk Barajt': 'Atatürk Reservoir',
  'Keban Baraji': 'Keban Reservoir',
};

export function localizeRiverName(raw: string, lang: Lang): string {
  if (!raw) return '';
  if (lang === 'tr') return RIVER_NAMES_TR[raw] || raw;
  return raw;
}

export function localizeLakeName(raw: string, lang: Lang): string {
  if (!raw) return '';
  if (lang === 'tr') return LAKE_NAMES_TR[raw] || raw;
  return LAKE_NAMES_EN[raw] || raw;
}
