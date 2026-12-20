import './style.css';
import { Harita } from './harita.js';
import { BulModu } from './bul.js';
import { yanlisIdleri } from './yanlislar.js';
import { DEPO_URL, TASLAK_MOD, KATMANLAR, IKONLAR, BUL_SORU_SECENEKLERI, BUL_SORU_SAYISI } from './ayarlar.js';

// data/ klasöründeki bütün .json dosyaları otomatik yüklenir.
const veriDosyalari = import.meta.glob('../data/*.json', { eager: true, import: 'default' });

const SVG_NS = 'http://www.w3.org/2000/svg';
const katmanBilgisi = Object.fromEntries(KATMANLAR.map((k) => [k.id, k]));

// Yayında yalnızca öğretmen onaylı öğeler görünür.
// Sıralama ayarlar.js'teki katman sırasını izler.
const katmanSirasi = KATMANLAR.map((k) => k.id);
const tumOgeler = Object.values(veriDosyalari)
  .flat()
  .filter((o) => katmanBilgisi[o.katman])
  .filter((o) => TASLAK_MOD || o.dogrulandi)
  .sort((a, b) => katmanSirasi.indexOf(a.katman) - katmanSirasi.indexOf(b.katman));

const durum = {
  mod: 'calis', // 'calis' | 'bul'
  kategori: 'tumu',
  acik: new Set(),
};

const IPUCLARI = {
  calis: 'Bir simgeye tıkla, adını gör. Tekrar tıklarsan gizlenir. Fare tekerleğiyle yakınlaş, sürükleyerek gez.',
  bul: 'Adı verilen yeri haritada tıkla. Ne kadar yakınsan o kadar çok puan. Yakınlaşmak serbest!',
};

let bulModu = null;

// "Haritada bul" tur uzunluğu: 10, 20 ya da 'hepsi'. Tarayıcıda hatırlanır.
const SORU_SAYISI_ANAHTARI = 'haritalarla-cografya:soru-sayisi';
let soruSayisi = (() => {
  try {
    const v = localStorage.getItem(SORU_SAYISI_ANAHTARI);
    if (v === 'hepsi') return 'hepsi';
    if (BUL_SORU_SECENEKLERI.includes(Number(v))) return Number(v);
  } catch {
    /* yok say */
  }
  return BUL_SORU_SAYISI;
})();

function soruSecimleriniCiz() {
  const secenekler = [...BUL_SORU_SECENEKLERI, 'hepsi'];
  const havuzBoyu = gorunenOgeler().length;
  $('soru-secimleri').replaceChildren(
    ...secenekler.map((s) => {
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'secim';
      d.textContent = s === 'hepsi' ? `Hepsi (${havuzBoyu})` : String(s);
      d.setAttribute('aria-pressed', String(s === soruSayisi));
      d.addEventListener('click', () => {
        soruSayisi = s;
        try {
          localStorage.setItem(SORU_SAYISI_ANAHTARI, String(s));
        } catch {
          /* yok say */
        }
        soruSecimleriniCiz();
        if (durum.mod === 'bul') bulModu.baslat();
      });
      return d;
    })
  );
}
let harita = null;

const $ = (id) => document.getElementById(id);

function ikon(katman, boyut = 18) {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('width', boyut);
  svg.setAttribute('height', boyut);
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'ikon');
  const yol = document.createElementNS(SVG_NS, 'path');
  yol.setAttribute('d', IKONLAR[katman]);
  svg.append(yol);
  return svg;
}

function gorunenOgeler() {
  if (durum.kategori === 'yanlis') {
    const idler = yanlisIdleri();
    return tumOgeler.filter((o) => idler.has(o.id));
  }
  // "Tümü" noktasal katmanları kapsar; iller kendi düğmesinden çalışılır
  if (durum.kategori === 'tumu') return tumOgeler.filter((o) => o.katman !== 'il');
  return tumOgeler.filter((o) => o.katman === durum.kategori);
}

const ilKodu = (o) => 'TR-' + o.plaka;

// ---------- Kategori düğmeleri ve lejant ----------

function kategorileriCiz() {
  const kap = $('kategoriler');
  const yanlislar = yanlisIdleri();
  const yanlisSayisi = tumOgeler.filter((o) => yanlislar.has(o.id)).length;
  const secenekler = [{ id: 'tumu', ad: 'Tümü' }, ...KATMANLAR];
  // "Yanlışlarım" düğmesi yalnızca listede yer varken (ya da o an seçiliyken) görünür
  if (yanlisSayisi > 0 || durum.kategori === 'yanlis') secenekler.push({ id: 'yanlis', ad: 'Yanlışlarım' });
  kap.replaceChildren(
    ...secenekler.map((s) => {
      const sayi =
        s.id === 'tumu'
          ? tumOgeler.filter((o) => o.katman !== 'il').length
          : s.id === 'yanlis'
            ? yanlisSayisi
            : tumOgeler.filter((o) => o.katman === s.id).length;
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'kategori' + (s.id === 'yanlis' ? ' kategori-yanlis' : '');
      d.dataset.id = s.id;
      d.innerHTML = `${s.ad} <span class="kategori-sayi">(${sayi})</span>`;
      d.addEventListener('click', () => {
        durum.kategori = s.id;
        guncelle();
        if (durum.mod === 'bul') bulModu.baslat();
      });
      return d;
    })
  );
}

function lejantiCiz() {
  $('lejant').replaceChildren(
    ...KATMANLAR.map((k) => {
      const s = document.createElement('span');
      s.className = 'lejant-oge';
      s.style.setProperty('--renk', k.renk);
      s.append(ikon(k.id), k.tekil);
      return s;
    })
  );
}

// ---------- Simgeler ----------

const pinler = new Map(); // id → { oge, yer, dugme, etiket, xy }

function pinleriKur(harita) {
  for (const o of tumOgeler) {
    const k = katmanBilgisi[o.katman];
    const yer = document.createElement('div');
    yer.className = 'pin-yeri' + (o.katman === 'il' ? ' il' : '');
    yer.dataset.id = o.id;

    const dugme = document.createElement('button');
    dugme.type = 'button';
    dugme.className = 'pin' + (o.dogrulandi ? '' : ' taslak') + (o.katman === 'il' ? ' pin-il' : '');
    dugme.style.setProperty('--renk', k.renk);
    if (o.katman === 'il') dugme.textContent = o.plaka; // illerde simge yerine plaka
    else dugme.append(ikon(o.katman));
    dugme.addEventListener('click', (e) => {
      e.stopPropagation(); // haritanın kendi tıklama işleyicisine gitmesin
      if (durum.acik.has(o.id)) durum.acik.delete(o.id);
      else durum.acik.add(o.id);
      guncelle();
    });

    const etiket = document.createElement('div');
    etiket.className = 'etiket';
    etiket.textContent = o.ad;
    etiket.hidden = true;

    yer.append(dugme, etiket);
    harita.pinKatmani.append(yer);
    pinler.set(o.id, { oge: o, yer, dugme, etiket, xy: harita.konum(o.konum) });
  }
}

function konumlariGuncelle(harita) {
  for (const p of pinler.values()) {
    const { sol, ust, gorunur } = harita.ekranKonumu(p.xy);
    p.yer.style.left = `${sol}%`;
    p.yer.style.top = `${ust}%`;
    p.yer.classList.toggle('disarida', !gorunur);
    // Kenara yakın etiketler içeri doğru açılsın
    p.etiket.classList.toggle('alta', ust < 14);
    p.etiket.classList.toggle('saga-yasla', sol > 86);
    p.etiket.classList.toggle('sola-yasla', sol < 10);
  }
}

// ---------- Genel güncelleme ----------

function modSec(mod) {
  durum.mod = mod;
  for (const d of document.querySelectorAll('.mod')) {
    d.setAttribute('aria-pressed', String(d.dataset.mod === mod));
  }
  const bul = mod === 'bul';
  $('harita').querySelector('.pin-katmani').hidden = bul; // çalışma simgeleri
  $('eylemler').hidden = bul;
  $('tur-uzunlugu').hidden = !bul;
  $('ipucu').textContent = IPUCLARI[mod];
  $('harita').classList.toggle('bul-modu', bul);
  if (bul) bulModu.baslat();
  else bulModu.durdur();
  guncelle(); // il vurgularını moda göre aç/kapat
}

function guncelle() {
  const gorunen = new Set(gorunenOgeler().map((o) => o.id));
  soruSecimleriniCiz();

  for (const d of document.querySelectorAll('.kategori')) {
    d.setAttribute('aria-pressed', String(d.dataset.id === durum.kategori));
  }

  for (const [id, p] of pinler) {
    const acik = durum.acik.has(id);
    const k = katmanBilgisi[p.oge.katman];
    p.yer.hidden = !gorunen.has(id);
    p.etiket.hidden = !acik;
    if (p.oge.katman === 'il') harita.ilVurgula(ilKodu(p.oge), acik && gorunen.has(id) && durum.mod === 'calis');
    p.yer.classList.toggle('acik', acik);
    p.dugme.setAttribute('aria-expanded', String(acik));
    p.dugme.setAttribute(
      'aria-label',
      `${k.tekil} simgesi: ${acik ? p.oge.ad + ' (gizlemek için tıkla)' : 'adını göstermek için tıkla'}`
    );
  }

  const acikSayisi = [...gorunen].filter((id) => durum.acik.has(id)).length;
  $('sayac').innerHTML = `Açılan: <b>${acikSayisi}</b> / ${gorunen.size}`;
}

// ---------- Başlangıç ----------

async function basla() {
  $('depo-link').href = DEPO_URL;
  $('taslak-uyari').hidden = !TASLAK_MOD;
  kategorileriCiz();
  lejantiCiz();

  const yanit = await fetch(`${import.meta.env.BASE_URL}geo/turkiye.topo.json`);
  const topo = await yanit.json();
  const h = new Harita($('harita'), topo);

  harita = h;
  pinleriKur(harita);

  // Çalışma modunda il sınırının içine tıklamak da o ili açar/kapatır
  harita.tiklaninca((lonlat) => {
    if (durum.mod !== 'calis') return;
    const kod = harita.ilBul(lonlat);
    if (!kod) return;
    const o = gorunenOgeler().find((x) => x.katman === 'il' && ilKodu(x) === kod);
    if (!o) return;
    if (durum.acik.has(o.id)) durum.acik.delete(o.id);
    else durum.acik.add(o.id);
    guncelle();
  });
  harita.degisince(() => konumlariGuncelle(harita));

  bulModu = new BulModu(harita, {
    havuz: gorunenOgeler,
    kategori: () => durum.kategori,
    katmanBilgisi,
    calismayaDon: () => modSec('calis'),
    soruSayisi: () => soruSayisi,
    ilAdi: (kod) => tumOgeler.find((o) => o.katman === 'il' && ilKodu(o) === kod)?.ad ?? null,
    yanlisDegisti: () => {
      kategorileriCiz();
      guncelle();
    },
    yanlislariCalis: () => {
      durum.kategori = 'yanlis';
      kategorileriCiz();
      guncelle();
      bulModu.baslat();
    },
    ogeler: {
      cubuk: $('bul-cubugu'),
      soruNo: $('bul-soru-no'),
      soru: $('bul-soru'),
      soruTuru: $('bul-soru-turu'),
      sonuc: $('bul-sonuc'),
      puan: $('bul-puan'),
      sonraki: $('bul-sonraki'),
      turSonu: $('tur-sonu'),
    },
  });
  for (const d of document.querySelectorAll('.mod')) {
    d.addEventListener('click', () => modSec(d.dataset.mod));
  }
  konumlariGuncelle(harita);
  guncelle();

  $('hepsini-goster').addEventListener('click', () => {
    for (const o of gorunenOgeler()) durum.acik.add(o.id);
    guncelle();
  });
  $('hepsini-gizle').addEventListener('click', () => {
    for (const o of gorunenOgeler()) durum.acik.delete(o.id);
    guncelle();
  });
  $('yakinlas').addEventListener('click', () => harita.yakinlastir(1.6));
  $('uzaklas').addEventListener('click', () => harita.yakinlastir(1 / 1.6));
  $('sifirla').addEventListener('click', () => harita.sifirla());

  if (tumOgeler.length === 0) {
    $('sayac').textContent = 'Henüz onaylanmış öğe yok.';
  }
}

basla().catch((hata) => {
  console.error(hata);
  $('harita').innerHTML = '<p class="yukleniyor">Harita yüklenemedi. Sayfayı yenilemeyi dene.</p>';
});
