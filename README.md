Öğrenciler için kitapları, filmleri, dersleri ve hedefleri ayrı uygulamalara dağılma sorununu, hepsini tek bir kişisel alanda toplayıp her günü renkli bir "yılım" takvimine işleyerek ve gelecekteki kendine tarihi gelene kadar açılmayan mektuplar yazdırarak çözen app.

# Kuytu

**Canlı:** https://kuytu.vercel.app ← *(deploy sonrası kendi linkinle değiştir)*

![Ana sayfa](docs/screenshots/ana-sayfa.png)

## Neler var?

| Bölüm | Ne yapıyor |
|---|---|
| 🏠 **Ana sayfa – Odanın yılı** | Her gün bir kare: kitap okuduğun günler yeşil, film/dizi eklediğin günler mavi, ders görevi bitirdiğin günler turuncu. Aynı gün birden çok şey yaptıysan renkler karışır (iki ya da üç parçaya bölünür). Son 13 hafta ya da bütün yıl. Bir güne tıklayınca ajandada o gün açılır. Ekstra veri girmen gerekmez, diğer bölümlerden kendi dolar. |
| 📚 **Kitaplık** | Kitaplar kapaklarından üretilen sırtlarla raflara dizilir, bazıları önden durur; üzerine gelince kapak, puan ve durum görünür. Kendi raflarını oluştur, kitapları sürükleyip taşı, sırt/kapak görünümü arasında geç. Her kitabın sayfası: puan, sayfa notları, alıntılar, yorum. Okuduğun kitabın ilerlemesi, okuma serisi, yıllık hedef ve “bu akşam ne okusam?” önerisi. |
| 📺 **İzlence** | Film ve diziler DVD olarak rafa dizilir; seçtiğin yapımın posteri televizyonda oynar. Yanda numarası, puanı, eklenme tarihi ve yorumun. Kumandayla önceki/sonraki yapıma geç. Kendi DVD raflarını oluştur, sürükle-bırak. |
| 📓 **Akademik ajanda** | **Özet:** bu haftanın işleri, gecikenler, sıradaki teslimler (ders, teslim tarihi, öncelik etiketleriyle) ve sınav geri sayımı. **Hafta:** 08:00–22:00 saatli ders programı; ders saatlerini bir kez gir, her hafta tekrar etsin. **Ay:** aylık takvim. **Gün:** günlük yapılacaklar. Ayrıca sınav haftası ve ders notları. |
| ✉️ **Mektuplar** | Zaman kapsülü: gelecekteki kendine mektup yaz, açılış tarihini seç; o güne kadar kilitli kalır. |
| 💬 **Not** | Anonim mesaj kutusu (Web3Forms); ad ve e-posta istemez. |

Maskotumuz **Damla**, kitap okuyan bir mürekkep damlası; başlıkta el sallar, izlencede televizyonun yanında oturur.

### İsimle arama (API anahtarı gerekmez)
- **Kitap:** Google Books + Open Library: adını yaz, kapağı, yazarı ve sayfa sayısı gelsin.
- **Film:** iTunes Search API: poster ve yıl.
- **Dizi:** TVmaze: poster ve tür.

Arama çalışmazsa her şey elle de girilebilir.

### Eşsiz özellik
Benzer uygulamalar ya sadece kitap ya sadece film ya da sadece ders takibi yapıyor. Kuytu üçünü tek yerde birleştiriyor ve hepsini **“Odanın yılı”** takviminde, aynı gün yaptığın şeylerin renklerini karıştırarak tek bakışta gösteriyor. Mektuplar da tarihi gelene kadar açılmıyor. Hesap ve sunucu gerekmez.

## Ekran görüntüleri

*(Görüntülerdeki kapak ve posterler örnek test görselleridir.)*

| Kitaplık | İzlence |
|---|---|
| ![](docs/screenshots/kitaplik.png) | ![](docs/screenshots/izlence.png) |

| Ajanda – özet | Ajanda – haftalık program |
|---|---|
| ![](docs/screenshots/ajanda-ozet.png) | ![](docs/screenshots/ajanda-hafta.png) |

![Telefon](docs/screenshots/telefon.png)

## Kurulum

```bash
git clone https://github.com/tuana0410/kuytu.git
cd kuytu
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/ klasörüne üretim çıktısı
```

Giriş gerekmez, deneme hesabı yok: açıp kullanmaya başlarsın.

## Teknik notlar

- React 19 + TypeScript + Vite, harici UI kütüphanesi yok. Yazı tipi Outfit (`@fontsource/outfit`, projeye gömülü).
- Tüm veriler tarayıcının `localStorage`'ında tutulur, sunucuya gönderilmez. Tarayıcı verisi silinirse veriler de gider.
- Mektup içeriği göz ucuyla okunmasın diye kodlanarak saklanır. Bu **şifreleme değildir**: geliştirici araçlarını bilen biri okuyabilir.
- Anonim mesaj kutusu [Web3Forms](https://web3forms.com) kullanır. Erişim anahtarı herkese açık olacak şekilde tasarlandığı için `src/components/AnonMessage.tsx` içinde durur. Başka API anahtarı yoktur, bu yüzden `.env.example` gerekmez.
- Boş ya da hatalı girdilerde (boş ad, geçersiz yıl ya da sayfa, geçmiş açılış tarihi, bitişi başlangıçtan önce olan ders saati) uygulama çökmez, açıklayıcı hata mesajı gösterir.

Benzer projelerin karşılaştırması: [docs/karsilastirma.md](docs/karsilastirma.md)

## Lisans
MIT
