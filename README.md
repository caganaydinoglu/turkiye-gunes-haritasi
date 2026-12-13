# Türkiye Güneş Atlası / Turkiye Solar Atlas

[Türkçe](#türkçe) | [English](#english)

**Canlı site / Live demo:** https://caganaydinoglu.github.io/turkiye-gunes-haritasi/

## Türkçe

Türkiye ve Kuzey Kıbrıs için il ve ilçe bazında güneş enerjisi santrali (GES) uygunluğunu harita üzerinde karşılaştıran web uygulaması.

> **Ön değerlendirme aracıdır.** Değerler sadeleştirilmiş bir modelden üretilir; ölçüm veya fizibilite raporu yerine geçmez.

### Özellikler

- İl ve ilçe haritası; sınır, nehir, dağ, bitki örtüsü ve etiket katmanları
- İki ölçek: arazi GES (1 MWp) ve çatı GES (10 kWp)
- Sıralama ekranı ve en fazla 4 bölgeyi yan yana karşılaştırma
- Puanlama yöntemini anlatan sayfa
- Açık ve koyu tema, Türkçe ve İngilizce arayüz

### Hesaplama nasıl yapılıyor?

1. Koda elle girilmiş 66 referans noktasından, ilçe merkezine mesafe ağırlıklı enterpolasyon (IDW) yapılır: ışınım (GHI), güneşlenme süresi, rakım ve eğim.
2. Her ilçeye küçük, tekrarlanabilir bir sapma eklenir; bazı ilçelerde eğim, arazi örtüsü ve rakım elle düzeltilir.
3. Özgül verim: `PVOUT = GHI × 0,855 × sıcaklık düzeltmesi`
4. Arazi puanı: `ışınım tabanı − eğim kesintisi − arazi örtüsü kesintisi`
   Çatı puanı: `ışınım tabanı × 0,92 + 8 − eğim etkisi`
5. İl değerleri, ilçe değerlerinin ortalamasıdır.

| Puan | Sınıf |
|---|---|
| 82 – 100 | Çok Uygun |
| 66 – 81 | Mantıklı |
| 50 – 65 | Koşullu Uygun |
| 34 – 49 | Sınırlı (Çatı Önerilir) |
| 0 – 33 | Düşük Verim |

### Bilinen sınırlamalar

- Referans noktalarındaki değerlerin kaynağı belgelenmemiştir ve doğrulanmamıştır.
- Eğim ve rakım, sayısal yükseklik modelinden değil enterpolasyondan gelir.
- Geri ödeme süreleri sabit maliyet varsayımlarına dayanan kaba tahminlerdir.

### Kurulum

[Bun](https://bun.sh) gereklidir.

```bash
git clone https://github.com/caganaydinoglu/turkiye-gunes-haritasi.git
cd turkiye-gunes-haritasi
bun install
bun run dev      # geliştirme sunucusu
bun run build    # üretim çıktısı: dist/
```

`main` dalına gönderilen her değişiklik GitHub Actions ile GitHub Pages'e yayınlanır.

## English

A web app that compares solar power plant (PV) suitability on a map, by province and district, for Turkiye and Northern Cyprus.

> **This is a screening tool.** Values come from a simplified model and do not replace measurements or a feasibility study.

### Features

- Province and district map with border, river, mountain, vegetation and label layers
- Two scales: utility ground-mounted (1 MWp) and rooftop (10 kWp)
- Rankings view and side-by-side comparison of up to 4 areas
- A page explaining the scoring method
- Light and dark themes, Turkish and English interface

### How the values are calculated

1. Irradiation (GHI), sunshine hours, elevation and slope are interpolated to each district centre by inverse distance weighting (IDW) from 66 reference points entered by hand in the code.
2. A small, repeatable variation is added to each district; some districts have slope, land cover and elevation adjusted manually.
3. Specific yield: `PVOUT = GHI × 0.855 × temperature correction`
4. Utility score: `irradiance base − slope deduction − land cover deduction`
   Rooftop score: `irradiance base × 0.92 + 8 − slope impact`
5. Province values are the average of their districts.

| Score | Class |
|---|---|
| 82 – 100 | Highly Suitable |
| 66 – 81 | Feasible |
| 50 – 65 | Conditional |
| 34 – 49 | Marginal (Rooftop) |
| 0 – 33 | Low Viability |

### Known limitations

- The sources of the reference point values are not documented and have not been verified.
- Slope and elevation come from interpolation, not from a digital elevation model.
- Payback periods are rough estimates based on fixed cost assumptions.

### Setup

Requires [Bun](https://bun.sh).

```bash
git clone https://github.com/caganaydinoglu/turkiye-gunes-haritasi.git
cd turkiye-gunes-haritasi
bun install
bun run dev      # development server
bun run build    # production output: dist/
```

Every push to `main` is deployed to GitHub Pages through GitHub Actions.

## Veri kaynakları / Data sources

Türkiye il ve ilçe sınırları / Turkish province and district boundaries: [geoBoundaries](https://www.geoboundaries.org) (Runfola et al., 2020), © OpenStreetMap contributors. İlçeler / districts: [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). İller / provinces: [CC BY-SA 2.0](https://creativecommons.org/licenses/by-sa/2.0/). Geometriler sadeleştirilmiştir / Geometries have been simplified.

## Geliştirici / Author

[Çağan Aydınoğlu](https://github.com/caganaydinoglu)
