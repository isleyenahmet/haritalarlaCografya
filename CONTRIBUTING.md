# Katkı rehberi

Haritalarla Coğrafya'ya katkı vermek için kod bilmeniz gerekmez. En değerli katkı, haritadaki bilgilerin doğru ve eksiksiz olması.

## Hata bildirmek

Yanlış yerde duran bir simge, yanlış yazılmış bir isim veya eksik bir yer gördüyseniz GitHub'da bir **Issue** açın. Şunları yazmanız yeterli:
- Hangi öğe (ör. "Salda Gölü")
- Sorun ne (ör. "simge gölün 20 km kuzeyinde")
- Doğrusu için kaynak (ders kitabı, Wikipedia, resmî kurum sayfası…)

## Veri eklemek veya düzeltmek

Veriler `data/` klasöründe, her katman için ayrı bir dosyada durur:
- `data/iller.json` (81 il; sınırlar haritadan gelir, burada ad, plaka, bölge ve etiket noktası durur)
- `data/goller.json`
- `data/daglar.json`
- `data/ovalar.json`
- `data/madenler.json`
- `data/enerji.json`
- `data/platolar.json`
- `data/gecitler.json`
- `data/kiyi.json`

Her satır bir yerdir:

```json
{"id": "tuz-golu", "ad": "Tuz Gölü", "katman": "gol", "olusum": "tektonik", "konum": [33.35, 38.75], "bolge": "İç Anadolu", "kaynak": "MEB Coğrafya ders kitabı; konum: Wikidata", "dogrulandi": true}
```

| Alan | Açıklama |
|---|---|
| `id` | Türkçe karaktersiz, küçük harf, tireli kısa ad. Her öğede farklı olmalı. |
| `ad` | Haritada görünecek ad. |
| `katman` | `il`, `gol`, `dag`, `ova`, `maden`, `enerji`, `plato`, `gecit` veya `kiyi`. |
| `olusum` | İsteğe bağlı. Göl için: tektonik, karstik, volkanik set, heyelan set, alüvyal set, kıyı set… Dağ için: kıvrım, kırılma, volkanik. |
| `tolerans_km` | İsteğe bağlı. "Haritada bul" modunda, tıklama doğru yere bu kadar km yakınsa tam puan verilir. Van Gölü veya uzun dağ sıraları gibi geniş yerler için büyütülür. Yazılmazsa katmanın varsayılanı (`src/ayarlar.js`) kullanılır. |
| `tur` | Maden, enerji ve kıyı katmanlarında tür: demir, bor, linyit, hidroelektrik, jeotermal… ya da körfez, yarımada, burun, ada. |
| `konum` | `[boylam, enlem]` sırasıyla, ondalık derece. Dikkat: önce **boylam** (doğu), sonra **enlem** (kuzey). Alanlarda (ova vb.) yaklaşık merkez. |
| `bolge` | Coğrafi bölge adı. |
| `kaynak` | Bilginin nereden alındığı. Zorunlu. |
| `dogrulandi` | Öğretmen kontrolünden geçtiyse `true`. Yayındaki sitede yalnızca `true` olanlar görünür. |

Koordinat bulmak için Wikidata veya Wikipedia'daki koordinatlar kullanılabilir (Wikidata kamu malıdır). Ders kitabı ve yayınevi haritalarındaki çizimleri, metinleri ve soruları kopyalamayın; bunlar telif kapsamındadır. Bu kaynaklardan yalnızca bilgi alınır ("Tuz Gölü tektonik bir göldür" gibi).

## Doğrulama

Yeni veya değiştirilmiş her öğe `"dogrulandi": false` ile eklenir. Bir coğrafya öğretmeni veya alan uzmanı kontrol edince `true` yapılır. Taslak öğeleri haritada görmek için siteyi bilgisayarınızda çalıştırın (README'deki adımlar); taslaklar kesik kenarlı simgeyle görünür.

## Kod

Kod katkıları da açığız. Büyük bir değişiklikten önce bir Issue açıp fikrinizi paylaşırsanız emek boşa gitmez. Proje bilerek sade tutuluyor: sunucu yok, giriş yok, az bağımlılık.
