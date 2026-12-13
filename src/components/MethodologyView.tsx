import type { Lang, TranslationDict } from '../i18n/translations';

interface MethodologyViewProps {
  t: TranslationDict;
  lang: Lang;
}

export function MethodologyView({ t, lang }: MethodologyViewProps) {
  const sections =
    lang === 'tr'
      ? [
          {
            title: '01. Güneş Işınımı ve Özgül Verim (GHI & PVOUT)',
            body: 'Her il ve ilçe için yıllık Global Yatay Işınım (GHI, kWh/m²/yıl) ve yıllık güneşlenme süresi, Türkiye ve Kuzey Kıbrıs genelindeki 66 referans noktasına ait yaklaşık değerlerden mesafe ağırlıklı (IDW) enterpolasyonla hesaplanır. Yüksek rakımlı yaylalarda (ör. Elmalı, Korkuteli, Van, Kayseri) serin ortam havası panel hücre sıcaklığını düşürerek +3,2% özgül verim avantajı sağlar; çok sıcak kıyı ovalarında ise ısınma kaybı nedeniyle −3,2% düzeltme uygulanır.',
          },
          {
            title: '02. Topoğrafya, Eğim ve Dağlık Arazi Kısıtları',
            body: 'Büyük ölçekli arazi tipi Güneş Enerjisi Santralleri (GES) için yalnızca güneş miktarı yeterli değildir. Toroslar, Kaçkarlar, Kuzey Anadolu Dağları ve Beşparmak Sıradağları gibi dik yamaçlarda hafriyat, çelik konstrüksiyon, yol erişimi ve sıra arası gölgelenme maliyetleri hızla yükselir. Bu nedenle Karapınar, Şanlıurfa-Viranşehir veya Kuzey Kıbrıs Mesarya Ovası gibi düz havzalar en yüksek puanı alır.',
          },
          {
            title: '03. Bitki Örtüsü ve Arazi Kullanımı',
            body: 'Karadeniz kıyı şeridindeki yoğun orman örtüsü, Ege zeytinlikleri ve Çukurova gibi birinci sınıf tarım deltaları arazi tipi santral tahsisinde doğal ve yasal kısıtlar oluşturur. Buna karşılık yarı kurak bozkır ve marjinal platolar tarımsal üretime zarar vermeden yüksek kapasiteli santral kurulumuna izin verir.',
          },
          {
            title: '04. Arazi GES ile Çatı GES Ayrımı',
            body: 'İstanbul, Bursa, İzmir veya Girne gibi yoğun kentsel ve eğimli bölgelerde arazi GES skoru düşerken; sanayi ve konut çatılarında yapılan öz tüketim GES yatırımları orman veya tarım arazisi kısıtına takılmadan yalnızca ışınım ve çatı ölçeğine göre değerlendirilir.',
          },
        ]
      : [
          {
            title: '01. Solar Irradiation & Specific PV Yield (GHI & PVOUT)',
            body: 'Annual Global Horizontal Irradiation (GHI, kWh/m²/year) and sunshine duration are spatially interpolated (IDW) from approximate values at 66 reference points across Turkiye and Northern Cyprus. High-altitude plateaus (>900 m) gain +3.2% specific yield from cooler air, whereas hot low-elevation southern plains incur a −3.2% thermal derating adjustment.',
          },
          {
            title: '02. Topography, Terrain Slope & Mountain Barriers',
            body: 'Utility-scale ground-mounted solar farms require gentle terrain as well as sunshine. Across steep slopes along the Taurus, Pontic, Kaçkar, and Kyrenia (Beşparmak) ridges, earthworks, racking steel, access roads, and inter-row shading raise capital costs—giving flat basins such as Karapınar, Şanlıurfa, and the Mesaoria Plain a decisive edge.',
          },
          {
            title: '03. Vegetation Cover & Land-Use Constraints',
            body: 'Dense temperate forests along the Black Sea coast, Aegean olive groves, and prime alluvial farmland deltas impose ecological and permitting constraints on utility arrays. Semi-arid steppes and marginal plateaus allow large-scale solar deployment without displacing productive agriculture or forests.',
          },
          {
            title: '04. Utility Ground vs. Rooftop Self-Consumption Scale',
            body: 'In dense urban or hilly coastal districts such as İstanbul, Bursa, İzmir, or Girne, ground-mounted scores drop due to land scarcity and slope—yet industrial and residential rooftop PV avoids land-use penalties and is scored primarily on PV yield.',
          },
        ];

  const verdictScale =
    lang === 'tr'
      ? [
          { range: '82 – 100', label: 'Çok Uygun', color: '#1B6B45', desc: 'Yüksek ışınım (genellikle ≥1.780 kWh/m²), düşük arazi eğimi ve marjinal/bozkır örtü. Ticari arazi GES için birincil öncelikli bölgeler.' },
          { range: '66 – 81', label: 'Mantıklı', color: '#4B8B63', desc: 'Güçlü güneş potansiyeli ve makul geri dönüş süresi (4,4–5,3 yıl). Hafif eğim veya yerel arazi kısıtları parsel seçimiyle kolayca yönetilebilir.' },
          { range: '50 – 65', label: 'Koşullu Uygun', color: '#9B998E', desc: 'Orta düzey ışınım veya belirgin yamaç eğimi / tarım-zeytinlik çakışması. Doğru parsel veya sanayi çatısı seçimiyle ekonomik olabilir.' },
          { range: '34 – 49', label: 'Sınırlı (Çatı Önerilir)', color: '#C2594B', desc: 'Yüksek bulutluluk, engebe veya yoğun orman örtüsü nedeniyle arazi santrali verimsizdir; yalnızca öz tüketim çatı projeleri önerilir.' },
          { range: '0 – 33', label: 'Düşük Verim', color: '#982727', desc: 'Düşük yıllık ışınım (<1.350 kWh/m²), sık bulutluluk ve dik ormanlık yamaçlar nedeniyle büyük ölçekli GES yatırımı ekonomik değildir.' },
        ]
      : [
          { range: '82 – 100', label: 'Highly Suitable', color: '#1B6B45', desc: 'High irradiance (typically ≥1,780 kWh/m²), flat terrain, and semi-arid/steppe cover. Top-tier zones for utility-scale solar.' },
          { range: '66 – 81', label: 'Feasible', color: '#4B8B63', desc: 'Strong solar resource and attractive payback (4.4–5.3 yrs). Moderate terrain or land-use factors are manageable with proper siting.' },
          { range: '50 – 65', label: 'Conditional', color: '#9B998E', desc: 'Moderate irradiance or notable slope/agricultural constraints. Viable on carefully vetted marginal plots or commercial rooftops.' },
          { range: '34 – 49', label: 'Marginal (Rooftop)', color: '#C2594B', desc: 'Cloud cover, slope, or dense forest make ground arrays suboptimal; focus on rooftop self-consumption installations.' },
          { range: '0 – 33', label: 'Low Viability', color: '#982727', desc: 'Low annual irradiance (<1,350 kWh/m²), persistent cloud cover, and steep forested mountains make utility solar uneconomical.' },
        ];

  const biomeDeductions =
    lang === 'tr'
      ? [
          { name: 'Bozkır / Güneydoğu Yarı Kurak Ova', raw: '0', applied: '0,0 puan' },
          { name: 'Mesarya Yarı Kurak Ovası (Kuzey Kıbrıs)', raw: '1', applied: '−0,5 puan' },
          { name: 'Ege Zeytinlik ve Maki Kuşağı', raw: '7', applied: '−3,4 puan' },
          { name: 'Kıyı Alüvyal Deltası (Tarım)', raw: '8', applied: '−3,8 puan' },
          { name: 'Akdeniz Maki ve Kızılçam', raw: '9', applied: '−4,3 puan' },
          { name: 'Yüksek Dağlık ve Alpin Çayır', raw: '10', applied: '−4,8 puan' },
          { name: 'Karadeniz Nemli Ormanı', raw: '20', applied: '−9,6 puan' },
        ]
      : [
          { name: 'Steppe / Southeastern Semi-Arid Plain', raw: '0', applied: '0.0 pts' },
          { name: 'Mesaoria Plain (Northern Cyprus)', raw: '1', applied: '−0.5 pts' },
          { name: 'Aegean Olive & Maquis Belt', raw: '7', applied: '−3.4 pts' },
          { name: 'Coastal Alluvial Delta (Farmland)', raw: '8', applied: '−3.8 pts' },
          { name: 'Mediterranean Maquis & Pine', raw: '9', applied: '−4.3 pts' },
          { name: 'Alpine Highland & Meadow', raw: '10', applied: '−4.8 pts' },
          { name: 'Black Sea Temperate Forest', raw: '20', applied: '−9.6 pts' },
        ];

  return (
    <div className="flex-1 overflow-y-auto bg-[#F5F1E8] dark:bg-[#111615] px-4 lg:px-8 py-8">
      <div className="max-w-5xl mx-auto space-y-8">
        <header className="border-b border-[#D8D0C1] dark:border-[#2E3834] pb-6">
          <h1 className="font-display text-2xl lg:text-3xl font-semibold text-[#1C2321] dark:text-[#ECE9E0] text-balance">
            {t.methodologyTitle}
          </h1>
          <p className="mt-2.5 text-sm lg:text-base text-[#4C5652] dark:text-[#A9B2AD] leading-relaxed max-w-3xl">
            {t.methodologySubtitle}
          </p>
        </header>

        {/* Exact Scoring Formula */}
        <section className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded p-6 space-y-4">
          <h2 className="font-display text-lg font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
            {lang === 'tr' ? 'Puanlama Formülü ve Karar Çıkarımı' : 'Scoring Formula & Decision Logic'}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="bg-[#F5F1E8]/80 dark:bg-[#111615]/80 border border-[#D8D0C1] dark:border-[#2E3834] rounded p-4 space-y-2">
              <div className="font-semibold text-[#1C2321] dark:text-[#ECE9E0]">{t.scaleUtility}</div>
              <div className="font-mono-tabular text-[#1B6B45] dark:text-[#4CD38A] font-medium">
                {lang === 'tr'
                  ? 'Puan = Işınım Tabanı − Eğim Kesintisi − Bitki/Arazi Kesintisi'
                  : 'Score = Irradiance Base − Slope Deduction − Land Cover Deduction'}
              </div>
              <p className="text-[#4C5652] dark:text-[#A9B2AD] leading-relaxed">
                {lang === 'tr'
                  ? 'Işınım Tabanı = 22 + ((GHI − 1120) / 880) × 78. Eğim 3,5° altında kesinti 0’dır; 8° üzerinde sert biçimde artar. Her ilçenin kendi dökümünü sağ panelden inceleyebilirsiniz.'
                  : 'Irradiance Base = 22 + ((GHI − 1120) / 880) × 78. Slope below 3.5° incurs 0 penalty, escalating steeply above 8°. Inspect each district’s exact breakdown in the sidebar.'}
              </p>
            </div>
            <div className="bg-[#F5F1E8]/80 dark:bg-[#111615]/80 border border-[#D8D0C1] dark:border-[#2E3834] rounded p-4 space-y-2">
              <div className="font-semibold text-[#1C2321] dark:text-[#ECE9E0]">{t.scaleRooftop}</div>
              <div className="font-mono-tabular text-[#1B6B45] dark:text-[#4CD38A] font-medium">
                {lang === 'tr'
                  ? 'Puan = (Işınım Tabanı × 0,92 + 8) − (Eğim Etkisi × 0,08)'
                  : 'Score = (Irradiance Base × 0.92 + 8) − (Slope Impact × 0.08)'}
              </div>
              <p className="text-[#4C5652] dark:text-[#A9B2AD] leading-relaxed">
                {lang === 'tr'
                  ? 'Çatı kurulumları orman veya tarım arazisi işgal etmediği için bitki örtüsü kesintisi 0 kabul edilir; karar doğrudan çatı ışınım verimi ve amortismana dayanır.'
                  : 'Rooftop installations do not displace forests or farmland, so land-cover penalty is 0 and suitability tracks rooftop solar yield and payback.'}
              </p>
            </div>
          </div>
        </section>

        {/* 5-Tier Verdict Threshold Table */}
        <section className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded overflow-hidden">
          <div className="px-5 py-4 border-b border-[#D8D0C1] dark:border-[#2E3834]">
            <h2 className="font-display text-lg font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
              {lang === 'tr' ? 'Karar Sınıfları ve Puan Aralıkları' : 'Verdict Categories & Score Thresholds'}
            </h2>
          </div>
          <div className="divide-y divide-[#EBE5D8] dark:divide-[#26302C]">
            {verdictScale.map((row) => (
              <div key={row.range} className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-5 text-xs">
                <div className="w-24 shrink-0 font-mono-tabular font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
                  {row.range}
                </div>
                <div className="w-44 shrink-0 flex items-center gap-2 font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
                  <span
                    className="w-3 h-3 rounded-xs shrink-0"
                    style={{ backgroundColor: row.color }}
                    aria-hidden="true"
                  />
                  <span>{row.label}</span>
                </div>
                <p className="text-[#4C5652] dark:text-[#A9B2AD] leading-relaxed">{row.desc}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 4 Core Scientific Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {sections.map((sec) => (
            <section
              key={sec.title}
              className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded p-5 space-y-2.5"
            >
              <h2 className="font-display text-lg font-semibold text-[#1C2321] dark:text-[#ECE9E0]">{sec.title}</h2>
              <p className="text-sm text-[#4C5652] dark:text-[#A9B2AD] leading-relaxed">{sec.body}</p>
            </section>
          ))}
        </div>

        {/* Land Cover & Slope Deduction Reference */}
        <section className="bg-[#FCFBF7] dark:bg-[#181F1D] border border-[#D8D0C1] dark:border-[#2E3834] rounded overflow-hidden">
          <div className="px-5 py-4 border-b border-[#D8D0C1] dark:border-[#2E3834]">
            <h2 className="font-display text-lg font-semibold text-[#1C2321] dark:text-[#ECE9E0]">
              {lang === 'tr'
                ? 'Arazi GES (1 MWp) Bitki Örtüsü Kesinti Tablosu'
                : 'Utility Ground (1 MWp) Land Cover Deduction Table'}
            </h2>
          </div>
          <div className="divide-y divide-[#EBE5D8] dark:divide-[#26302C] text-xs">
            {biomeDeductions.map((b) => (
              <div key={b.name} className="px-5 py-2.5 flex items-center justify-between gap-4">
                <span className="text-[#1C2321] dark:text-[#ECE9E0] font-medium">{b.name}</span>
                <span className="font-mono-tabular font-semibold text-[#982727] dark:text-red-400">{b.applied}</span>
              </div>
            ))}
          </div>
        </section>

        <p className="text-xs text-[#59635E] dark:text-[#9CA5A0]">
          {lang === 'tr' ? 'İl ve ilçe sınırları: ' : 'Province and district boundaries: '}
          <a href="https://www.geoboundaries.org" target="_blank" rel="noopener noreferrer" className="underline">
            geoBoundaries
          </a>
          {', © OpenStreetMap '}
          {lang === 'tr' ? 'katkıcıları' : 'contributors'} (ODbL, CC BY-SA 2.0).
        </p>

        <div className="bg-[#1C2321] dark:bg-[#181F1D] dark:border dark:border-[#2E3834] text-[#FCFBF7] rounded p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <img
              src={`${import.meta.env.BASE_URL}assets/brand/transparent_white_logo_72bdfb0c.png`}
              alt="Logo"
              className="h-10 w-10 object-contain shrink-0"
            />
            <div>
              <div className="font-display text-base font-semibold tracking-tight">
                Çağan Aydınoğlu
              </div>
              <p className="text-xs text-[#C2C7C4] mt-0.5">{t.europeRoadmapNote}</p>
            </div>
          </div>
          <a
            href="https://github.com/caganaydinoglu"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded border border-white/25 text-xs font-mono-tabular font-medium text-[#FCFBF7] hover:bg-white/10 transition-colors shrink-0"
          >
            <span>github.com/caganaydinoglu</span>
          </a>
        </div>
      </div>
    </div>
  );
}
