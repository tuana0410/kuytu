# Benzer projeler karşılaştırması

Kuytu'nun iki ana parçasına (zaman kapsülü mektup + kitap rafı) en çok benzeyen, sitesi yayında olan iki GitHub projesi.

> ✏️ **Test notları** bölümlerini siteleri kendin açıp doldur: ana akış, telefon görünümü (tarayıcıda F12 → telefon simgesi), boş/hatalı girdi, metin ve tasarımda “slop”.

---

## 1. FutureMe (iamtgiri)

- **Site:** https://iamtgiri.github.io/futureme
- **Repo:** https://github.com/iamtgiri/futureme *(linkin açıldığını kontrol et)*

**Neyi iyi yapıyor**
- Mektup gerçekten e-postayla geliyor (Supabase + Resend + GitHub Actions), tarayıcı kapalı olsa bile ulaşıyor.
- 6 ay / 1 yıl / 5 yıl gibi hazır tarih seçenekleri var, 5000 karakter sayacı var.
- Hesap açmadan kullanılabiliyor.

**Nerede takılıyor**
- Metin dili çok genel, pazarlama tonunda (“A message across time”, “magical as receiving one”). Yapay zekâ ile yazılmış gibi duruyor.
- Sadece mektup var. Yazdığın mektupları sonra bir arada göremiyorsun.
- Mektubu yazmak için e-posta adresini vermen gerekiyor, anonim değil.

**✏️ Test notları**
- Ana akış:
- Telefon görünümü:
- Boş mektup / geçmiş tarih / geçersiz e-posta:
- Slop:

---

## 2. MyReads (janluke)

- **Site:** https://janluke-myreads.netlify.app/
- **Repo:** https://github.com/janluke/my-reads

**Neyi iyi yapıyor**
- Klasik üç raf: Okuyorum / Okumak istiyorum / Okudum. Kitaplar raflar arasında taşınabiliyor.
- Kitap aramayla ekleniyor, kapak görselleri geliyor.

**Nerede takılıyor**
- JavaScript kapalıyken yalnızca “You need to enable JavaScript” yazısı görünüyor.
- Udacity'nin ders projesi. Kitap verisini Udacity'nin sunucusundan çekiyor, o sunucu kapanırsa uygulama boş kalır. *(Açıp kontrol et.)*
- Kitaba not ya da yorum yazılamıyor, raftaki sıra kullanıcıya bırakılmıyor.
- Film, ders ya da mektup gibi başka bir şey yok.

**✏️ Test notları**
- Ana akış:
- Telefon görünümü:
- Boş arama / anlamsız arama:
- Slop:

---

## Kuytu neyi farklı yapıyor

| | FutureMe | MyReads | **Kuytu** |
|---|---|---|---|
| Geleceğe mektup | ✅ (e-posta ile) | ❌ | ✅ tarihe kadar kilitli, mektup kutusunda geri sayım |
| Kitap rafları | ❌ | ✅ | ✅ + kendi sıran + kitap başına fikir |
| Film/dizi rafı + puan | ❌ | ❌ | ✅ DVD rafı, posteri TV'de oynar, 1–5 yıldız |
| Ders / sınav takvimi | ❌ | ❌ | ✅ özet panosu, saatli haftalık program, aylık takvim |
| Hepsini birleştiren yıl takvimi | ❌ | ❌ | ✅ “Odanın yılı”: aynı gün yapılanlar renk olarak karışır |
| Hesap / e-posta gerekir mi | e-posta | hayır | **hayır** |
| Sunucu gerekir mi | evet | evet (Udacity API) | **hayır**, her şey tarayıcıda |

**Kuytu'nun zayıf yanı (dürüst not):** Veriler tek tarayıcıda duruyor. Telefon ile bilgisayar arasında senkronize olmuyor ve mektup e-postayla gelmiyor, uygulamayı açman gerekiyor. Sonraki sürüm için: JSON olarak dışa/içe aktarma.
