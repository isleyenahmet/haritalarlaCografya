// Türkiye dilsiz haritasını SVG olarak çizer; yakınlaştırma ve kaydırmayı yönetir.
// Simgeler (HTML düğmeleri) harita.js'in verdiği konumlara göre main.js tarafından yerleştirilir.

import { geoConicConformal, geoContains, geoPath } from 'd3-geo';
import { feature, mesh } from 'topojson-client';

const SVG_NS = 'http://www.w3.org/2000/svg';
const GENISLIK = 1000; // haritanın iç koordinat genişliği
const PAY = 24;        // Türkiye'nin çevresinde bırakılan boşluk
const EN_AZ = 1;
const EN_COK = 6;
const SURUKLEME_ESIGI = 4; // px; bundan az hareket "tıklama" sayılır

function svgOge(ad, nitelikler = {}) {
  const oge = document.createElementNS(SVG_NS, ad);
  for (const [k, v] of Object.entries(nitelikler)) oge.setAttribute(k, v);
  return oge;
}

export class Harita {
  constructor(kap, topo) {
    this.kap = kap;
    this.dinleyiciler = [];

    const turkiye = feature(topo, topo.objects.turkiye);
    const ilSinirlari = mesh(topo, topo.objects.iller, (a, b) => a !== b);
    // İl şekilleri: "TR-06" gibi kodla erişilir (illeri vurgulamak ve tıklananı bulmak için)
    this.iller = new Map(feature(topo, topo.objects.iller).features.map((f) => [f.properties.kod, f]));
    const ulkeler = feature(topo, topo.objects.ulkeler);
    const goller = feature(topo, topo.objects.goller);

    // Projeksiyon: Türkiye için uygun konik projeksiyon, genişliğe oturtulur.
    const proj = geoConicConformal()
      .parallels([37, 41])
      .rotate([-35.2, 0])
      .fitWidth(GENISLIK - 2 * PAY, turkiye);
    let sinir = geoPath(proj).bounds(turkiye);
    const [tx, ty] = proj.translate();
    proj.translate([tx + PAY - sinir[0][0], ty + PAY - sinir[0][1]]);
    sinir = geoPath(proj).bounds(turkiye);

    this.W = GENISLIK;
    this.H = Math.round(sinir[1][1] + PAY);
    proj.clipExtent([[-60, -60], [this.W + 60, this.H + 60]]);
    this.proj = proj;
    const yol = geoPath(proj);
    this.yol = yol;

    // Görünüm: k = yakınlık, (vx, vy) = görünen alanın sol üst köşesi
    this.k = 1;
    this.vx = 0;
    this.vy = 0;

    const svg = svgOge('svg', {
      viewBox: `0 0 ${this.W} ${this.H}`,
      class: 'harita-svg',
      role: 'img',
      'aria-label': 'Türkiye dilsiz haritası',
      preserveAspectRatio: 'xMidYMid meet',
    });
    const ince = { 'vector-effect': 'non-scaling-stroke' };
    // Görünür alanın tamamen dışında kalan şekiller için d3 null döndürür; onları atla.
    const ekle = (geo, nitelikler) => {
      const d = yol(geo);
      if (d) svg.append(svgOge('path', { d, ...nitelikler }));
    };
    svg.append(svgOge('rect', { x: -60, y: -60, width: this.W + 120, height: this.H + 120, class: 'deniz' }));
    for (const f of ulkeler.features) {
      if (f.properties.kod === 'TUR') continue;
      ekle(f, { class: 'komsu', ...ince });
    }
    ekle(turkiye, { class: 'kara' });
    // Çalışma modunda açılan illerin dolgusu
    this.vurguKatmani = svgOge('g', { class: 'vurgu-katmani' });
    svg.append(this.vurguKatmani);
    this.vurgular = new Map();
    ekle(ilSinirlari, { class: 'il-siniri', ...ince });
    for (const f of goller.features) {
      ekle(f, { class: 'gol-alani', ...ince });
    }
    ekle(turkiye, { class: 'kiyi', ...ince });

    // "Haritada bul" modunun çizgileri buraya çizilir (harita koordinatında)
    this.cizimKatmani = svgOge('g', { class: 'cizim-katmani' });
    svg.append(this.cizimKatmani);
    this.svg = svg;

    // Çalışma modunun simgeleri
    this.pinKatmani = document.createElement('div');
    this.pinKatmani.className = 'pin-katmani';

    // "Haritada bul" modunun işaretleri (tıklanan nokta, doğru yer)
    this.ustKatman = document.createElement('div');
    this.ustKatman.className = 'pin-katmani';

    kap.replaceChildren(svg, this.pinKatmani, this.ustKatman);
    kap.style.aspectRatio = `${this.W} / ${this.H}`;

    this.#etkilesimKur();
  }

  /** [boylam, enlem] → haritanın iç koordinatı [x, y] */
  konum(lonlat) {
    return this.proj(lonlat);
  }

  /** İç koordinat → görünür alandaki yüzde konum. Görünmüyorsa gorunur=false. */
  ekranKonumu([x, y]) {
    const gw = this.W / this.k;
    const gh = this.H / this.k;
    const sol = ((x - this.vx) / gw) * 100;
    const ust = ((y - this.vy) / gh) * 100;
    const gorunur = sol > -2 && sol < 102 && ust > -2 && ust < 102;
    return { sol, ust, gorunur };
  }

  /** Tıklanan [boylam, enlem] hangi ilin içinde? "TR-06" gibi kod ya da null. */
  ilBul(lonlat) {
    for (const [kod, f] of this.iller) if (geoContains(f, lonlat)) return kod;
    return null;
  }

  /** İlin SVG yolu (vurgulamak için) */
  ilYolu(kod) {
    const f = this.iller.get(kod);
    return f ? this.yol(f) : null;
  }

  /** Noktadan ilin sınırına en kısa mesafe (km, yaklaşık) */
  ilMesafeKm(lonlat, kod, mesafeFn) {
    const f = this.iller.get(kod);
    if (!f) return Infinity;
    const halkalar = f.geometry.type === 'Polygon' ? f.geometry.coordinates : f.geometry.coordinates.flat();
    let enAz = Infinity;
    for (const halka of halkalar) for (const nokta of halka) enAz = Math.min(enAz, mesafeFn(lonlat, nokta));
    return enAz;
  }

  /** Çalışma modunda bir ili renkli göster / gizle */
  ilVurgula(kod, acik) {
    const var_ = this.vurgular.get(kod);
    if (acik && !var_) {
      const yol = svgOge('path', { d: this.ilYolu(kod), class: 'il-vurgu' });
      this.vurguKatmani.append(yol);
      this.vurgular.set(kod, yol);
    } else if (!acik && var_) {
      var_.remove();
      this.vurgular.delete(kod);
    }
  }

  /** Harita koordinatı [x, y] → [boylam, enlem] */
  tersKonum(xy) {
    return this.proj.invert(xy);
  }

  degisince(fn) {
    this.dinleyiciler.push(fn);
  }

  /** Haritaya (sürükleme olmadan) tıklanınca fn([boylam, enlem], [x, y]) çağrılır. */
  tiklaninca(fn) {
    this.kap.addEventListener('click', (e) => {
      const r = this.kap.getBoundingClientRect();
      const x = this.vx + ((e.clientX - r.left) / r.width) * (this.W / this.k);
      const y = this.vy + ((e.clientY - r.top) / r.height) * (this.H / this.k);
      fn(this.tersKonum([x, y]), [x, y]);
    });
  }

  yakinlastir(carpan, fx = 0.5, fy = 0.5) {
    const yeniK = Math.min(EN_COK, Math.max(EN_AZ, this.k * carpan));
    // İmlecin altındaki nokta yerinde kalsın
    const bx = this.vx + (fx * this.W) / this.k;
    const by = this.vy + (fy * this.H) / this.k;
    this.k = yeniK;
    this.vx = bx - (fx * this.W) / this.k;
    this.vy = by - (fy * this.H) / this.k;
    this.#guncelle();
  }

  sifirla() {
    this.k = 1;
    this.vx = 0;
    this.vy = 0;
    this.#guncelle();
  }

  #guncelle() {
    const gw = this.W / this.k;
    const gh = this.H / this.k;
    this.vx = Math.min(Math.max(this.vx, 0), this.W - gw);
    this.vy = Math.min(Math.max(this.vy, 0), this.H - gh);
    this.svg.setAttribute('viewBox', `${this.vx} ${this.vy} ${gw} ${gh}`);
    this.kap.classList.toggle('yakin', this.k > 1.01);
    for (const fn of this.dinleyiciler) fn();
  }

  #etkilesimKur() {
    const kap = this.kap;

    kap.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const r = kap.getBoundingClientRect();
        const carpan = Math.exp(-e.deltaY * 0.0015);
        this.yakinlastir(carpan, (e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height);
      },
      { passive: false }
    );

    let basla = null;
    this.suruklendi = false;

    kap.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      basla = { x: e.clientX, y: e.clientY, vx: this.vx, vy: this.vy, id: e.pointerId };
      this.suruklendi = false;
    });

    kap.addEventListener('pointermove', (e) => {
      if (!basla || e.pointerId !== basla.id) return;
      const dx = e.clientX - basla.x;
      const dy = e.clientY - basla.y;
      if (!this.suruklendi && Math.hypot(dx, dy) < SURUKLEME_ESIGI) return;
      if (!this.suruklendi) {
        this.suruklendi = true;
        kap.setPointerCapture(e.pointerId);
        kap.classList.add('surukleniyor');
      }
      const r = kap.getBoundingClientRect();
      this.vx = basla.vx - (dx / r.width) * (this.W / this.k);
      this.vy = basla.vy - (dy / r.height) * (this.H / this.k);
      this.#guncelle();
    });

    const birak = (e) => {
      if (!basla || e.pointerId !== basla.id) return;
      basla = null;
      kap.classList.remove('surukleniyor');
    };
    kap.addEventListener('pointerup', birak);
    kap.addEventListener('pointercancel', birak);

    // Sürükleme bittiğinde, altında kalan simgeye "tıklama" gitmesin
    kap.addEventListener(
      'click',
      (e) => {
        if (this.suruklendi) {
          e.stopPropagation();
          e.preventDefault();
          this.suruklendi = false;
        }
      },
      true
    );
  }
}
