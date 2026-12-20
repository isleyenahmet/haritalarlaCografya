// "Haritada bul" modu: adı verilen yeri kullanıcı haritada işaretler,
// mesafeye göre puan alır. Tur sonunda özet ve tarayıcıda saklanan rekor gösterilir.

import { BUL_TOLERANS_KM } from './ayarlar.js';
import { cevabiIsle, yanlisIdleri } from './yanlislar.js';

const SVG_NS = 'http://www.w3.org/2000/svg';
const REKOR_ANAHTARI = 'haritalarla-cografya:rekor:';
const GORULEN_ANAHTARI = 'haritalarla-cografya:gorulen:';

/** İki [boylam, enlem] noktası arasındaki mesafe (km). */
export function mesafeKm([lon1, lat1], [lon2, lat2]) {
  const R = 6371;
  const rad = Math.PI / 180;
  const dLat = (lat2 - lat1) * rad;
  const dLon = (lon2 - lon1) * rad;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

/** Tolerans içindeyse 100; dışındaysa uzaklaştıkça azalan puan. */
export function puanHesapla(km, tolerans) {
  if (km <= tolerans) return 100;
  return Math.round(100 * Math.exp(-(km - tolerans) / 100));
}

function karistir(dizi) {
  const a = [...dizi];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Rekorlar katman ve tur uzunluğu başına tutulur (10 soruluk turlarınki eski anahtarla uyumlu)
const rekorAnahtari = (kategori, n) => REKOR_ANAHTARI + kategori + (n === 10 ? '' : ':' + n);

function rekorOku(kategori, n) {
  try {
    return Number(localStorage.getItem(rekorAnahtari(kategori, n))) || 0;
  } catch {
    return 0;
  }
}

function rekorYaz(kategori, n, puan) {
  try {
    localStorage.setItem(rekorAnahtari(kategori, n), String(puan));
  } catch {
    /* gizli sekme vb.: rekor saklanamaz, sorun değil */
  }
}

// Bir katmanda, tüm yerler sorulana kadar tekrar sormamak için görülenler listesi
function gorulenOku(kategori) {
  try {
    return new Set(JSON.parse(localStorage.getItem(GORULEN_ANAHTARI + kategori) || '[]'));
  } catch {
    return new Set();
  }
}

function gorulenYaz(kategori, kume) {
  try {
    localStorage.setItem(GORULEN_ANAHTARI + kategori, JSON.stringify([...kume]));
  } catch {
    /* saklanamazsa her tur yine karışık başlar */
  }
}

function oge(etiket, sinif, metin) {
  const e = document.createElement(etiket);
  if (sinif) e.className = sinif;
  if (metin !== undefined) e.textContent = metin;
  return e;
}

export class BulModu {
  /**
   * @param harita   Harita örneği
   * @param secenek  { havuz: () => öğe dizisi, kategori: () => kategori id'si, katmanBilgisi, ogeler: {...DOM}, calismayaDon: fn }
   */
  constructor(harita, secenek) {
    this.harita = harita;
    this.s = secenek;
    this.e = secenek.ogeler;
    this.aktif = false;
    this.isaretler = []; // { yer, xy }

    harita.tiklaninca((lonlat, xy) => this.#tikla(lonlat, xy));
    harita.degisince(() => this.#konumla());
    this.e.sonraki.addEventListener('click', () => this.#sonraki());
  }

  baslat() {
    this.aktif = true;
    this.#temizle();
    this.e.turSonu.hidden = true;
    this.e.cubuk.hidden = false;

    const havuz = this.s.havuz();
    const secim = this.s.soruSayisi(); // 10, 20 ya da 'hepsi'
    this.kategori = this.s.kategori();
    this.havuzBoyu = havuz.length;

    if (secim === 'hepsi') {
      // Katmandaki her yer bir kez, karışık sırayla
      this.sorular = karistir(havuz);
    } else {
      // Önce bu döngüde henüz sorulmamış yerler; bitince döngü baştan başlar
      const n = Math.min(secim, havuz.length);
      const idler = new Set(havuz.map((o) => o.id));
      let gorulen = new Set([...gorulenOku(this.kategori)].filter((id) => idler.has(id)));
      if (gorulen.size >= havuz.length) gorulen = new Set();
      const kalan = karistir(havuz.filter((o) => !gorulen.has(o.id)));
      this.sorular = kalan.slice(0, n);
      if (this.sorular.length < n) {
        // Döngünün sonu: kalanlar yetmezse, yeni döngüden (bu turdakiler hariç) tamamla
        const buTur = new Set(this.sorular.map((o) => o.id));
        const ek = karistir(havuz.filter((o) => !buTur.has(o.id))).slice(0, n - this.sorular.length);
        this.yeniDonguBasi = this.sorular.length; // bu sıradan sonrası yeni döngüye sayılır
        this.sorular = [...this.sorular, ...ek];
      } else {
        this.yeniDonguBasi = null;
      }
      this.gorulen = gorulen;
    }
    this.secim = secim;
    this.donguTamamlandi = false;
    this.sira = 0;
    this.toplam = 0;
    this.cevaplar = [];

    if (this.sorular.length === 0) {
      this.e.soruNo.textContent = '';
      this.e.soru.textContent =
        this.s.kategori() === 'yanlis'
          ? 'Yanlışlarım listen boş. Harika!'
          : 'Bu katmanda henüz onaylanmış yer yok.';
      this.e.soruTuru.textContent = '';
      this.e.sonuc.textContent = '';
      this.e.puan.textContent = '';
      this.e.sonraki.hidden = true;
      return;
    }
    this.#soruGoster();
  }

  durdur() {
    this.aktif = false;
    this.#temizle();
    this.e.cubuk.hidden = true;
    this.e.turSonu.hidden = true;
  }

  #soruGoster() {
    const o = this.sorular[this.sira];
    const k = this.s.katmanBilgisi[o.katman];
    this.bekliyor = true;
    this.#temizle();
    this.e.soruNo.textContent = `Soru ${this.sira + 1} / ${this.sorular.length}`;
    this.e.soru.textContent = `${o.ad} nerede?`;
    this.e.soruTuru.textContent = k.tekil;
    this.e.soruTuru.style.setProperty('--renk', k.renk);
    this.e.sonuc.textContent = 'Haritada yerini tıkla.';
    this.e.sonuc.className = 'bul-sonuc';
    this.e.puan.innerHTML = `Puan: <b>${this.toplam}</b>`;
    this.e.sonraki.hidden = true;
  }

  #tikla(lonlat, xy) {
    if (!this.aktif || !this.bekliyor) return;
    this.bekliyor = false;

    const o = this.sorular[this.sira];
    const k = this.s.katmanBilgisi[o.katman];
    const il = o.katman === 'il';
    const ilKod = il ? 'TR-' + o.plaka : null;
    const tiklananIl = il ? this.harita.ilBul(lonlat) : null;
    let km;
    if (il) {
      // İllerde: sınırın içine tıklamak tam puan, dışındaysa sınıra olan mesafe
      km = tiklananIl === ilKod ? 0 : this.harita.ilMesafeKm(lonlat, ilKod, mesafeKm);
    } else {
      km = mesafeKm(lonlat, o.konum);
    }
    const tolerans = o.tolerans_km ?? BUL_TOLERANS_KM[o.katman] ?? 20;
    const puan = puanHesapla(km, tolerans);
    this.toplam += puan;
    this.cevaplar.push({ oge: o, km, puan });
    this.#gorulduIsaretle(o);
    if (cevabiIsle(o.id, puan)) this.s.yanlisDegisti();

    const dogruXY = this.harita.konum(o.konum);

    // İllerde: doğru il ve (yanlışsa) tıklanan il boyanır
    if (il) {
      if (tiklananIl && tiklananIl !== ilKod) this.#ilBoya(tiklananIl, 'il-yanlis');
      this.#ilBoya(ilKod, 'il-dogru');
    }

    // Tıklanan nokta ile doğru yer arasına kesikli çizgi
    if (puan < 100 && !il) {
      const cizgi = document.createElementNS(SVG_NS, 'line');
      cizgi.setAttribute('x1', xy[0]);
      cizgi.setAttribute('y1', xy[1]);
      cizgi.setAttribute('x2', dogruXY[0]);
      cizgi.setAttribute('y2', dogruXY[1]);
      cizgi.setAttribute('class', 'bul-cizgi');
      cizgi.setAttribute('vector-effect', 'non-scaling-stroke');
      this.harita.cizimKatmani.append(cizgi);
    }

    // Tıklanan nokta
    const tik = oge('div', 'pin-yeri');
    tik.append(oge('div', 'bul-tik'));
    this.harita.ustKatman.append(tik);
    this.isaretler.push({ yer: tik, xy });

    // Doğru yer ve adı
    const dogru = oge('div', 'pin-yeri acik');
    const nokta = oge('div', 'bul-dogru');
    nokta.style.setProperty('--renk', k.renk);
    const etiket = oge('div', 'etiket', o.ad);
    dogru.append(nokta, etiket);
    this.harita.ustKatman.append(dogru);
    this.isaretler.push({ yer: dogru, xy: dogruXY, etiket });
    this.#konumla();

    if (puan === 100) {
      this.e.sonuc.textContent = 'Tam isabet! +100';
      this.e.sonuc.className = 'bul-sonuc iyi';
    } else if (il) {
      const ad = tiklananIl ? this.s.ilAdi(tiklananIl) : null;
      this.e.sonuc.textContent =
        (ad ? `Tıkladığın yer: ${ad}. ` : '') + `${o.ad} ${Math.round(km)} km ötede. +${puan}`;
      this.e.sonuc.className = 'bul-sonuc' + (puan >= 50 ? ' orta' : ' kotu');
    } else {
      this.e.sonuc.textContent = `${Math.round(km)} km uzaktaydın. +${puan}`;
      this.e.sonuc.className = 'bul-sonuc' + (puan >= 50 ? ' orta' : ' kotu');
    }
    this.e.puan.innerHTML = `Puan: <b>${this.toplam}</b>`;

    const son = this.sira === this.sorular.length - 1;
    this.e.sonraki.textContent = son ? 'Sonucu gör' : 'Sonraki soru';
    this.e.sonraki.hidden = false;
    this.e.sonraki.focus();
  }

  #gorulduIsaretle(o) {
    if (this.secim === 'hepsi') return;
    if (this.yeniDonguBasi !== null && this.sira === this.yeniDonguBasi) {
      // Önceki döngü tamamlandı, yenisi başlıyor
      this.donguTamamlandi = true;
      this.gorulen = new Set();
    }
    this.gorulen.add(o.id);
    gorulenYaz(this.kategori, this.gorulen);
  }

  #sonraki() {
    if (this.sira < this.sorular.length - 1) {
      this.sira++;
      this.#soruGoster();
    } else {
      this.#turSonu();
    }
  }

  #turSonu() {
    this.#temizle();
    this.e.sonraki.hidden = true;
    this.e.sonuc.textContent = '';
    this.e.soruNo.textContent = 'Tur bitti';
    this.e.soru.textContent = 'Sonuçların haritanın üstünde.';
    this.e.soruTuru.textContent = '';

    const kategori = this.kategori;
    const n = this.sorular.length;
    const enFazla = n * 100;
    const eskiRekor = rekorOku(kategori, n);
    const yeniRekor = this.toplam > eskiRekor;
    if (yeniRekor) rekorYaz(kategori, n, this.toplam);

    const kutu = this.e.turSonu;
    const icerik = oge('div', 'tur-sonu-kart');
    icerik.setAttribute('role', 'dialog');
    icerik.setAttribute('aria-label', 'Tur sonucu');

    icerik.append(oge('p', 'tur-sonu-ust', 'Tur bitti'));
    const skor = oge('p', 'tur-sonu-skor');
    skor.append(oge('b', '', String(this.toplam)), ` / ${enFazla}`);
    icerik.append(skor);
    icerik.append(
      oge('p', 'tur-sonu-rekor', yeniRekor ? `Yeni rekor! (${n} soruluk tur)` : `${n} soruluk rekorun: ${eskiRekor}`)
    );

    // İlerleme: bu katmandaki yerlerin kaçı soruldu?
    if (this.secim === 'hepsi') {
      icerik.append(oge('p', 'tur-sonu-ilerleme', `Bu katmandaki ${this.havuzBoyu} yerin hepsini çalıştın.`));
    } else {
      const gorulen = this.gorulen.size;
      let metin;
      if (gorulen >= this.havuzBoyu) {
        metin = `Bu katmandaki ${this.havuzBoyu} yerin hepsi soruldu. Sonraki tur yeni, karışık bir sırayla başlar.`;
      } else if (this.donguTamamlandi) {
        metin = `Bu katmandaki ${this.havuzBoyu} yerin hepsi en az bir kez soruldu! Sıra baştan karıştırıldı; yeni sırada ${gorulen} yer soruldu.`;
      } else {
        metin = `Bu katmandaki ${this.havuzBoyu} yerden ${gorulen} tanesi soruldu. Sonraki tur kalanlarla devam eder.`;
      }
      icerik.append(oge('p', 'tur-sonu-ilerleme', metin));
    }
    this.donguTamamlandi = false;

    const tekrar = this.cevaplar
      .filter((c) => c.puan < 70)
      .sort((a, b) => b.km - a.km)
      .slice(0, 5);
    if (tekrar.length) {
      icerik.append(oge('p', 'tur-sonu-baslik', 'Tekrar çalışman gerekenler'));
      icerik.append(oge('p', 'tur-sonu-not', 'Bunlar "Yanlışlarım" listene eklendi.'));
      const liste = oge('ul', 'tur-sonu-liste');
      for (const c of tekrar) {
        const li = oge('li');
        li.append(oge('span', '', c.oge.ad), oge('span', 'tur-sonu-km', `${Math.round(c.km)} km`));
        liste.append(li);
      }
      icerik.append(liste);
    } else {
      icerik.append(oge('p', 'tur-sonu-baslik', 'Hepsini yakın buldun, harika!'));
    }

    const dugmeler = oge('div', 'tur-sonu-dugmeler');
    const yeni = oge('button', 'dugme dugme-dolu', 'Yeni tur');
    yeni.type = 'button';
    yeni.addEventListener('click', () => this.baslat());
    const don = oge('button', 'dugme dugme-cizgi', 'Çalışma moduna dön');
    don.type = 'button';
    don.addEventListener('click', () => this.s.calismayaDon());
    dugmeler.append(yeni);
    const yanlisSayisi = yanlisIdleri().size;
    if (yanlisSayisi > 0 && kategori !== 'yanlis') {
      const yanlis = oge('button', 'dugme dugme-cizgi', `Yanlışlarımı çalış (${yanlisSayisi})`);
      yanlis.type = 'button';
      yanlis.addEventListener('click', () => this.s.yanlislariCalis());
      dugmeler.append(yanlis);
    }
    dugmeler.append(don);
    icerik.append(dugmeler);

    kutu.replaceChildren(icerik);
    kutu.hidden = false;
    yeni.focus();
  }

  #ilBoya(kod, sinif) {
    const d = this.harita.ilYolu(kod);
    if (!d) return;
    const yol = document.createElementNS(SVG_NS, 'path');
    yol.setAttribute('d', d);
    yol.setAttribute('class', sinif);
    this.harita.cizimKatmani.prepend(yol);
  }

  #temizle() {
    for (const i of this.isaretler) i.yer.remove();
    this.isaretler = [];
    this.harita.cizimKatmani.replaceChildren();
  }

  #konumla() {
    for (const i of this.isaretler) {
      const { sol, ust, gorunur } = this.harita.ekranKonumu(i.xy);
      i.yer.style.left = `${sol}%`;
      i.yer.style.top = `${ust}%`;
      i.yer.classList.toggle('disarida', !gorunur);
      if (i.etiket) {
        i.etiket.classList.toggle('alta', ust < 14);
        i.etiket.classList.toggle('saga-yasla', sol > 86);
        i.etiket.classList.toggle('sola-yasla', sol < 10);
      }
    }
  }
}
