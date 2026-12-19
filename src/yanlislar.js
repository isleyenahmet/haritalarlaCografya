// "Yanlışlarım" listesi: "Haritada bul" modunda kaçırılan yerler tarayıcıda saklanır.
// Bir yer 70 puanın altında alınırsa listeye girer, 90 ve üstü alınırsa listeden çıkar.

const ANAHTAR = 'haritalarla-cografya:yanlislar';
export const LISTEYE_GIR_ALTINDA = 70;
export const LISTEDEN_CIK_USTU = 90;

function oku() {
  try {
    const veri = JSON.parse(localStorage.getItem(ANAHTAR) || '{}');
    return veri && typeof veri === 'object' ? veri : {};
  } catch {
    return {};
  }
}

function yaz(veri) {
  try {
    localStorage.setItem(ANAHTAR, JSON.stringify(veri));
  } catch {
    /* gizli sekme vb.: liste saklanamaz, sorun değil */
  }
}

/** Bir cevabın sonucunu listeye işler. Liste değiştiyse true döner. */
export function cevabiIsle(id, puan) {
  const veri = oku();
  if (puan < LISTEYE_GIR_ALTINDA) {
    veri[id] = (veri[id] || 0) + 1;
    yaz(veri);
    return true;
  }
  if (puan >= LISTEDEN_CIK_USTU && id in veri) {
    delete veri[id];
    yaz(veri);
    return true;
  }
  return false;
}

/** Listedeki yerlerin id'leri */
export function yanlisIdleri() {
  return new Set(Object.keys(oku()));
}

export function listeyiTemizle() {
  yaz({});
}
