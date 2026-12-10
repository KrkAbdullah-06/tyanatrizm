// Tur içerikleri eski siteden (nigdetyanaturizm.com) alındı; yazım hataları düzeltildi.
export type TourType = "gunubirlik" | "konaklamali";

export type Tour = {
  slug: string;
  title: string;
  shortTitle: string;
  type: TourType;
  duration: string;
  accommodation?: string;
  region: string;
  summary: string;
  cover: string;
  gallery: string[];
  stops: string[];
  days: { title: string; text: string }[];
  included: string[];
  excluded: string[];
  notes?: string[];
  schedule?: string;
};

export const TOUR_TYPE_LABEL: Record<TourType, string> = {
  gunubirlik: "Günübirlik",
  konaklamali: "Konaklamalı",
};

const SIGORTA = "1618 sayılı Turizm Kanunu'na göre zorunlu seyahat sigortası";

export const tours: Tour[] = [
  {
    slug: "kapadokya",
    title: "Günübirlik Balon Seyirli Kapadokya Turu",
    shortTitle: "Kapadokya Turu",
    type: "gunubirlik",
    duration: "Günübirlik",
    region: "İç Anadolu",
    summary:
      "Gün doğarken Aşk Vadisi'nde yüzlerce balonun havalanışını izleyin; peri bacaları, Paşabağları, Asmalı Konak ve Kaymaklı Yeraltı Şehri ile dolu bir gün.",
    cover: "/images/cover-kapadokya.webp",
    gallery: ["/images/bg-taryn.webp", "/images/cover-kapadokya.webp"],
    stops: ["Aşk Vadisi", "Güvercinlik Vadisi", "Panorama", "Çömlek Atölyesi", "Devrent (Hayal) Vadisi", "Paşabağları", "Asmalı Konak", "Kaymaklı Yeraltı Şehri"],
    days: [
      {
        title: "Balon seyri ve Kapadokya vadileri",
        text: "Belirtilen tarih ve saatte ofisimizin önünde toplanıp Kapadokya'ya doğru yola çıkıyoruz. Sabah 05.30 civarında ilk durağımız Aşk Vadisi'nde, eşsiz manzara eşliğinde sıcak hava balonlarının ısınmasını ve kalkışını izliyoruz. Ardından serpme kahvaltı için restoranımıza geçiyoruz (ekstra). Rehberimiz eşliğinde Güvercinlik Vadisi'ne gidiyor, güvercin yuvalarını ve peri bacaları arasındaki uçuşlarını izliyoruz; meşhur sütle kavrulmuş kabak çekirdeği ve elma çayını tadıyoruz. Panorama'da büyüleyici Kapadokya manzarasını izledikten sonra çanak çömlek yapımını izlemeye ve denemeye gidiyoruz. Dağın içine oyulmuş restoranda öğle yemeğimizi alıyoruz (ekstra). Devrent (Hayal) Vadisi'nde deveye benzeyen peri bacasını gördükten sonra Ürgüp'e geçiyor; Paşabağları ve pek çok diziye ev sahipliği yapan Asmalı Konak'ı geziyoruz. Bölgenin üzüm ve şarapçılık kültürünü Turasan Şarap Mahzeni'nde tanıdıktan sonra dönüş yolunda bölgenin en büyük yeraltı şehri Kaymaklı'yı geziyor ve dönüşe geçiyoruz.",
      },
    ],
    included: ["Ulaşım", SIGORTA, "Profesyonel rehberlik hizmeti"],
    excluded: ["Müze ve ören yeri giriş ücretleri", "Kahvaltı", "ATV turu", "Öğle yemeği"],
  },
  {
    slug: "erciyes",
    title: "Günübirlik Erciyes Kayak Turu",
    shortTitle: "Erciyes Turu",
    type: "gunubirlik",
    duration: "Günübirlik",
    region: "İç Anadolu",
    schedule: "Her hafta sonu · Cumartesi – Pazar",
    summary:
      "Türkiye'nin en sevilen kayak merkezinde kar keyfi: kayak, snowboard, kızak ve zirveye teleferik. Dönüşte Kayseri Forum AVM molası.",
    cover: "/images/cover-erciyes-turu.webp",
    gallery: ["/images/g-p3.webp", "/images/cover-erciyes-turu.webp"],
    stops: ["Sultan Sazlığı", "Erciyes Kayak Merkezi", "Teleferik", "Kayseri Forum AVM"],
    days: [
      {
        title: "Erciyes'te kar macerası",
        text: "Belirtilen nokta ve saatlerde sizi karşıladıktan sonra yolculuğumuza başlıyoruz. Yolda tur programını anlatıyor, ikramlar ve eğlenceli aktivitelerle ilk durağımız Sultan Sazlığı Mesire Alanı'na ulaşıyoruz. Serbest zamanın ardından 11.00 civarında Erciyes Kayak Merkezi'ndeyiz. Rehberimizin bilgilendirmesinin ardından kar maceramız başlıyor: dilerseniz kayak, snowboard veya kızak kiralayabilir, teleferikle Erciyes'in zirvesine çıkıp manzaranın keyfini çıkarabilirsiniz. Serbest zaman bitiminde Kayseri Forum AVM'ye geçiyor, ardından eve dönüş yolculuğumuza başlıyoruz.",
      },
    ],
    included: ["Ulaşım", SIGORTA, "Rehberlik hizmeti"],
    excluded: ["Öğle yemeği", "Kayak / kızak ekipmanları", "Teleferik ücreti", "Kişisel harcamalar"],
  },
  {
    slug: "mardin-midyat",
    title: "Günübirlik Sıra Geceli Mardin – Midyat Turu",
    shortTitle: "Mardin – Midyat Turu",
    type: "gunubirlik",
    duration: "Günübirlik",
    region: "Güneydoğu Anadolu",
    summary:
      "Mezopotamya'nın incisi Mardin'in taş sokakları, Kasımiye Medresesi, Mor Gabriel Manastırı ve Midyat'ın gümüşçüler çarşısı.",
    cover: "/images/cover-mardin-midyat.webp",
    gallery: ["/images/g-hakkimizda2.webp", "/images/cover-mardin-midyat.webp"],
    stops: ["Kasımiye Medresesi", "Eski Mardin Sokakları", "Eski Postane", "Mardin Ulu Camii", "Mor Gabriel Manastırı", "Midyat Konukevi", "Gümüşçüler Çarşısı"],
    days: [
      {
        title: "Mardin ve Midyat",
        text: "Belirlenen nokta ve saatlerde sizi karşıladıktan sonra, gecesi gerdanlık gündüzü seyranlık Mezopotamya'nın incisi Mardin'e yolculuğumuz başlıyor. Sabahın ilk ışıklarında Mardin'deki kahvaltı molasının ardından 15. yüzyıldan bugüne ulaşan Kasımiye Medresesi ile güne başlıyoruz. Rehberimiz eşliğinde Eski Mardin sokaklarını, tarihi Eski Postane'yi ve Artuklu döneminden kalma Ulu Cami'yi geziyoruz. Serbest zamanda yöreye özgü dibek kahvesinin ve badem şekerinin tadına bakabilirsiniz. Ardından Midyat'a geçiyor; ayakta kalan en eski Süryani Ortodoks manastırı Mor Gabriel'i, pek çok diziye ev sahipliği yapan Midyat Konukevi'ni ve hemen yakındaki Gümüşçüler Çarşısı'nı geziyoruz. Serbest zamanın ardından dönüş yolculuğumuz başlıyor.",
      },
    ],
    included: ["Ulaşım", SIGORTA, "Profesyonel rehberlik hizmeti"],
    excluded: ["Müze ve ören yeri giriş ücretleri", "İlk gün kahvaltı", "Öğle yemekleri"],
  },
  {
    slug: "dogu-karadeniz",
    title: "Boydan Boya Doğu Karadeniz & Batum Turu",
    shortTitle: "Doğu Karadeniz Turu",
    type: "konaklamali",
    duration: "3 Gece 4 Gün",
    accommodation: "1 gece Fırtına Vadisi · 1 gece Batum · 1 gece Trabzon",
    region: "Karadeniz",
    summary:
      "Sümela Manastırı, Uzungöl, Çeçeva Çay Bahçesi, Ayder Yaylası, Fırtına Vadisi ve Gürcistan Batum — Karadeniz'i uçtan uca yaşayın.",
    cover: "/images/cover-dogu-karadeniz.webp",
    gallery: ["/images/g-uzungol.webp", "/images/g-sumela.webp", "/images/g-ayder.webp", "/images/g-firtina.webp", "/images/g-palovit.webp", "/images/g-borcka.webp"],
    stops: ["Sümela Manastırı", "Uzungöl", "Çeçeva Çay Bahçesi", "Ayder Yaylası", "Fırtına Vadisi", "Batum", "Ordu Boztepe", "Samsun"],
    days: [
      {
        title: "1. Gün · Sümela Manastırı – Uzungöl – Çeçeva Çay Bahçesi – Fırtına Vadisi",
        text: "Belirtilen nokta ve saatte buluştuktan sonra Doğu Karadeniz turumuz başlıyor. Sabah Zigana Tüneli'nden geçerek Karadeniz'e merhaba diyoruz. Altındere Vadisi'ne hâkim Karadağ'ın eteklerinde sarp bir kayalığa kurulmuş Sümela Manastırı'nı rehberimiz eşliğinde geziyor, ardından Uzungöl'e geçiyoruz. Uzungöl'de öğle yemeği ve serbest zamanın ardından Rize Çayeli'ne, oradan servislerle Haremtepe Çeçeva Çay Bahçesi'ne çıkıyoruz. Simetrik çay bahçelerinin arasındaki programın ardından Fırtına Vadisi'ndeki otelimize yerleşiyoruz. Akşam yemeği otelde set menü.",
      },
      {
        title: "2. Gün · Zilkale – Şenyuva Köprüsü – Çinçiva Köyü – Ayder Yaylası – Batum",
        text: "Kahvaltının ardından yayla servisleriyle Zilkale'ye çıkıyoruz. Şenyuva Köprüsü, Çinçiva Köyü ve Timisvat Köprüsü'nü gezip öğle saatlerinde Ayder Yaylası'na varıyoruz. Serbest zamanın ardından Batum'a doğru yola çıkıyoruz. Sarp sınır kapısındaki işlemlerin ardından Roma döneminden kalma Gonio Kalesi'ni panoramik olarak görüyor, Çoruh Nehri boyunca Batum merkeze ulaşıyoruz. Kısa bir şehir gezisinin ardından otelimize geçiyoruz. Konaklama: Batum Sky Tower Otel.",
      },
      {
        title: "3. Gün · Batum – Çay Fabrikası – Sürmene Bıçakçısı",
        text: "Kahvaltının ardından Batum turumuz başlıyor: Orta Camii, Poseidon Anıtı, Tiyatro Meydanı, Medea Heykeli, Ali ve Nino Heykeli, Alfabe Kulesi, meşhur dönme dolap ve Avrupa Meydanı. Serbest zamanın ardından Sarp sınır kapısından çıkış yapıp Trabzon'a doğru yola çıkıyoruz. Çay fabrikası ve Sürmene bıçakçısına uğradıktan sonra Trabzon'daki otelimize yerleşiyoruz.",
      },
      {
        title: "4. Gün · Atatürk Köşkü – Ordu Boztepe – Bandırma Vapuru – İlkadım Anıtı",
        text: "Kahvaltının ardından Trabzon'daki Atatürk Köşkü'nü geziyor, Ordu'ya geçip sahilden teleferikle Boztepe'ye çıkıyoruz. Terme civarında öğle yemeğinin ardından Samsun'da Bandırma Vapuru'nu ve Atatürk'ün Samsun'a ilk ayak bastığı nokta olan İlkadım Anıtı'nı geziyoruz. Serbest zamanın ardından dönüş yolculuğumuz başlıyor; sabah saatlerinde sizi karşıladığımız noktalarda vedalaşıyoruz.",
      },
    ],
    included: ["Ulaşım", "3 gece otel konaklama", "3 sabah kahvaltısı", "3 akşam yemeği", "Rehberlik hizmeti", SIGORTA],
    excluded: ["Müze ve ören yeri girişleri", "Batum yurt dışı pul ücreti", "Batum şehir içi transfer", "Yayla paketi"],
    notes: [
      "Kalkış noktası: Niğde Tyana Turizm ofis önü, saat 18:00.",
      "Rezervasyon için kişi başı 2.000 TL kapora alınır; kalan tutar tur tarihine 5 gün kalaya kadar tamamlanabilir.",
      "Rehber, hava ve yol durumuna göre programda değişiklik yapabilir (gezilecek yerler sabit kalmak şartıyla).",
      "Batum'a üzerinde T.C. kimlik numarası bulunan fotoğraflı yeni kimlik kartı veya pasaport ile geçilir. T.C. vatandaşı olmayan misafirler pasaport ile geçer.",
      "Ebeveyni yanında olmayan 18 yaş altı misafirlerin Batum'a geçişi için noter onaylı muvafakatname gerekir. Deforme kimliklerle geçişte sorun yaşanabilir.",
    ],
  },
  {
    slug: "bati-karadeniz",
    title: "Batı Karadeniz Turu",
    shortTitle: "Batı Karadeniz Turu",
    type: "konaklamali",
    duration: "1 Gece 2 Gün",
    accommodation: "1 gece otel konaklama (Bolu Gerede)",
    region: "Karadeniz",
    summary:
      "Safranbolu'nun tarihi çarşıları, Amasra'nın eşsiz koyları, Yedigöller'in (veya Abant'ın) doğası ve Gölcük Gölü.",
    cover: "/images/cover-bati-karadeniz.webp",
    gallery: ["/images/bg-yunustug.webp", "/images/cover-bati-karadeniz.webp", "/images/g-p2.webp"],
    stops: ["Safranbolu", "Hıdırlık Tepesi", "Cam Teras", "Amasra", "Yedigöller / Abant Gölü", "Gölcük Gölü"],
    days: [
      {
        title: "1. Gün · Safranbolu – Amasra",
        text: "Belirtilen nokta ve saatlerde buluştuktan sonra Batı Karadeniz turumuz başlıyor. Safranbolu'da kahvaltının ardından tarihi sokaklardan geçerek Semerciler, Manifaturacılar, Bakırcılar ve Demirciler çarşılarını, ardından Kaymakamlar Konağı'nı geziyoruz. Lokum imalatı hakkında bilgi aldıktan sonra Hıdırlık Tepesi'nde ve Cam Teras'ta fotoğraf molası veriyoruz. Fatih Sultan Mehmet'in “Çeşm-i Cihan bu mu ola?” dediği Amasra'da balıkçılarda öğle yemeğinin ardından Çekiciler Çarşısı'nı, Kemere Köprüsü'nü ve Amasra Kalesi'ni geziyoruz. Serbest zamanın ardından Bolu Gerede'deki otelimize geçiyoruz. Akşam yemeği otelde.",
      },
      {
        title: "2. Gün · Yedigöller veya Abant Gölü – Gölcük Gölü",
        text: "Kahvaltının ardından Büyükgöl, Seringöl, Deringöl, Nazlıgöl, Küçükgöl, İncegöl ve Sazlıgöl'ü barındıran Yedigöller Milli Parkı'na çıkıyoruz (hava koşulları izin vermezse Abant Gölü'ne gidilir). Bol oksijenli havada serbest yürüyüş ve fotoğraf molasının ardından Gölcük Gölü'ne geçiyoruz. Göl çevresindeki yürüyüşün ardından dönüş yolculuğumuz başlıyor.",
      },
    ],
    included: ["Ulaşım", "1 gece konaklama", "1 sabah kahvaltısı", "1 akşam yemeği", "Milli park giriş ücretleri", SIGORTA, "Profesyonel rehberlik hizmeti"],
    excluded: ["Yedigöller transfer ücreti", "Öğle yemekleri"],
  },
  {
    slug: "gap-turu",
    title: "GAP Turu",
    shortTitle: "GAP Turu",
    type: "konaklamali",
    duration: "1 Gece 2 Gün",
    accommodation: "Real Konak Otel Batman (veya Grand Hasankeyf Otel)",
    region: "Güneydoğu Anadolu",
    summary:
      "Mardin, Midyat, Mor Gabriel, Diyarbakır, insanlığın ilk tapınağı Göbeklitepe, Balıklıgöl ve sıra gecesi.",
    cover: "/images/cover-gap-turu.webp",
    gallery: ["/images/cover-gap-turu.webp", "/images/g-hakkimizda2.webp", "/images/cover-mardin-midyat.webp"],
    stops: ["Mardin", "Kasımiye Medresesi", "Midyat", "Mor Gabriel Manastırı", "Diyarbakır", "Göbeklitepe", "Balıklıgöl", "Sıra Gecesi"],
    days: [
      {
        title: "1. Gün · Mardin – Midyat – Mor Gabriel Manastırı",
        text: "Gece yolculuğunun ardından sabah 07.30 civarında Mardin'e varıyoruz. Kahvaltı molası sonrası tarihi Mardin sokaklarında yürüyerek Kasımiye Medresesi, Eski Mardin ve Ulu Cami'yi geziyoruz. Midyat'ta öğle yemeğinin ardından Gümüşçüler Çarşısı, Devlet Konukevi (Hercai dizisi) ve Mor Gabriel Manastırı ile programımıza devam ediyoruz. Ardından Batman'daki otelimize geçiyoruz. Akşam yemeği otelde.",
      },
      {
        title: "2. Gün · Diyarbakır – Göbeklitepe – Şanlıurfa – Sıra Gecesi",
        text: "Kahvaltının ardından Diyarbakır'da Ulu Cami, Hasanpaşa Hanı, Hevsel Bahçeleri ve On Gözlü Köprü'yü geziyoruz. Şanlıurfa'da öğle yemeğinin ardından dünyanın bilinen en eski tapınak yapıları Göbeklitepe'yi rehberimiz eşliğinde geziyoruz. Balıklıgöl, Ayn Zeliha Gölü, Halil-ür Rahman Camii, Bakırcılar ve Urfa Çarşısı'nı gezdikten sonra sıra gecesi için konukevine geçiyoruz. Yöresel lezzetler ve eğlenceyle dolu gecenin ardından dönüş yolculuğumuz başlıyor.",
      },
    ],
    included: ["Ulaşım", "1 gece otel konaklama", "1 sabah kahvaltısı", "1 akşam yemeği", SIGORTA, "Profesyonel rehberlik hizmeti"],
    excluded: ["Müze ve ören yeri giriş ücretleri", "İlk gün kahvaltı", "Öğle yemekleri", "Sıra gecesi"],
  },
  {
    slug: "istanbul-adalar",
    title: "Bursa – İstanbul Adalar ve Saraylar Turu",
    shortTitle: "İstanbul Adalar Turu",
    type: "konaklamali",
    duration: "2 Gece 3 Gün",
    accommodation: "2 gece İstanbul'da otel konaklama",
    region: "Marmara",
    summary:
      "Cumalıkızık'ta serpme kahvaltı, Bursa, Beylerbeyi ve Dolmabahçe sarayları, Büyükada, Ayasofya, Yerebatan Sarnıcı, Boğaz'da tekne turu ve Galata Kulesi.",
    cover: "/images/cover-istanbul-adalar.webp",
    gallery: ["/images/g-adalar.webp", "/images/g-hakkimizda1.webp", "/images/g-p1.webp", "/images/cover-istanbul-adalar.webp"],
    stops: ["Cumalıkızık", "Bursa Ulu Cami", "Koza Han", "Beylerbeyi Sarayı", "Dolmabahçe Sarayı", "Büyükada", "Ayasofya", "Yerebatan Sarnıcı", "Boğaz Turu", "Galata Kulesi"],
    days: [
      {
        title: "1. Gün · Cumalıkızık Köyü – Bursa Merkez",
        text: "Gece yolculuğunun ardından UNESCO Dünya Mirası Geçici Listesi'ndeki Cumalıkızık'ta yöresel serpme kahvaltımızı alıyoruz. Renkli kerpiç, ahşap ve taş evlerin arasındaki köy gezisinin ardından Bursa merkezde Panorama 1326 Bursa Fetih Müzesi'ni, Ulu Cami'yi geziyor, Tophane Tepesi'nden şehri seyrediyoruz. Koza Han'daki serbest zamanın ardından İstanbul'daki otelimize geçiyoruz. Akşam yemeği otelde.",
      },
      {
        title: "2. Gün · Beylerbeyi Sarayı – Dolmabahçe Sarayı – Büyükada",
        text: "Kahvaltının ardından Boğaz Köprüsü'nün altındaki Beylerbeyi Sarayı'nı ve Dolmabahçe Sarayı'nı rehber eşliğinde geziyoruz. Ardından yaklaşık 30 dakikalık vapur yolculuğuyla begonvilleri, köşkleri ve motorlu taşıtların yasak olduğu sokaklarıyla Büyükada'ya geçiyoruz. Ada gezisinin ardından vapurla diğer adaları da görerek Anadolu yakasına dönüyor, Bostancı'daki otelimize yerleşiyoruz. Akşam yemeği otelde.",
      },
      {
        title: "3. Gün · Ayasofya – Yerebatan Sarnıcı – Boğaz'da tekne turu – Galata Kulesi",
        text: "Kahvaltının ardından Avrupa yakasına geçip Ayasofya Camii ve Yerebatan Sarnıcı'nı geziyoruz. Ardından 1 saatlik Boğaz tekne turunda Dolmabahçe ve Çırağan sarayları, Ortaköy Camii, 15 Temmuz Şehitler Köprüsü, tarihi yalılar ve Kız Kulesi'ni görüyoruz. İstanbul'un simgesi Galata Kulesi'ndeki serbest zamanın ardından dönüş yolculuğumuz başlıyor.",
      },
    ],
    included: ["Ulaşım", "2 gece otel konaklama", "2 sabah kahvaltısı", "2 akşam yemeği", "Adalar vapur ücreti", "Profesyonel rehberlik hizmeti", SIGORTA],
    excluded: ["İlk gün kahvaltı", "Otel dışında alınacak yemekler", "Müze ve ören yeri giriş ücretleri", "Boğaz tekne turu"],
  },
  {
    slug: "kuzey-ege",
    title: "Butik Ege Turu",
    shortTitle: "Kuzey Ege Turu",
    type: "konaklamali",
    duration: "2 Gece 3 Gün",
    accommodation: "2 gece İzmir merkezde otel konaklama",
    region: "Ege",
    summary:
      "Şeytan Sofrası, Cunda Adası, Eski Foça, Sığacık, Alaçatı, Şirince, Efes Antik Kenti ve Pamukkale travertenleri.",
    cover: "/images/cover-kuzey-ege.webp",
    gallery: ["/images/cover-kuzey-ege.webp", "/images/bg-arakli.webp", "/images/bg-yunustug.webp"],
    stops: ["Şeytan Sofrası", "Cunda Adası", "Eski Foça", "Sığacık", "Alaçatı", "Barbaros Köyü", "Efes Antik Kenti", "Şirince", "Pamukkale"],
    days: [
      {
        title: "1. Gün · Şeytan Sofrası – Cunda Adası – Eski Foça",
        text: "Sabah zeytinlikleri ve koyları kuşbakışı izlemek için çam ormanlarıyla kaplı Şeytan Sofrası'na çıkıyor, Midilli manzarası eşliğinde fotoğraf molası veriyoruz. Ayvalık'ta kahvaltı (meşhur Ayvalık tostu!) sonrası Cunda Adası'na geçip Taksiyarhis Kilisesi'nin yanından Arnavut kaldırımlı sokaklarda yürüyoruz. Ardından antik adı Phokaia olan Eski Foça'nın taş evlerini ve balıkçı limanını geziyoruz. İzmir'deki otelimize yerleşiyor, akşam yemeğinin ardından dileyenler Alsancak Kordon'da yürüyüş yapabiliyor.",
      },
      {
        title: "2. Gün · Sığacık – Alaçatı – Barbaros Köyü – İzmir Konak Meydanı",
        text: "Kahvaltının ardından turizmin yeni gözdesi Sığacık'ın şirin sokaklarında geziyoruz. Alaçatı'da rengârenk taş evleri ve hayat dolu sokakları rehberimizle gezip Yel Değirmenleri'nde serbest zaman veriyoruz. Korkuluk festivaliyle ünlü Barbaros Köyü'nün ardından İzmir'deki otelimize dönüyoruz.",
      },
      {
        title: "3. Gün · Efes Antik Kenti – Şirince – Pamukkale",
        text: "Kahvaltının ardından Efes Antik Kenti'ni geziyoruz. Meyve şaraplarıyla ünlü eski Rum köyü Şirince'de şarap mahzeni ziyaretinin ardından Pamukkale travertenlerine geçiyoruz. Termal suların oluşturduğu bembeyaz teraslarda gezimizi tamamlayıp dönüş yolculuğumuza başlıyoruz.",
      },
    ],
    included: ["Ulaşım", "2 gece konaklama", "2 sabah kahvaltısı", "2 akşam yemeği", SIGORTA, "Profesyonel rehberlik hizmeti"],
    excluded: ["Müze ve ören yeri giriş ücretleri", "Otel dışında alınan yemekler"],
  },
];

export function getTour(slug: string) {
  return tours.find((t) => t.slug === slug);
}

export const generalInfo = [
  "Katılımcılar araca bindikleri noktada bırakılır; farklı noktalarda yolcu indirme yapılmaz. Başlangıç ve bitiş saatleri toplu taşıma saatlerine denk gelmeyebilir.",
  "Sitedeki saatler bilgilendirme amaçlıdır. Kesin buluşma saati, noktası ve rehber bilgisi turdan önce SMS ile gönderilir; ulaşmazsa ofisimizi arayınız.",
  "Hava, yol ve olağanüstü durumlar nedeniyle programda değişiklik yapma hakkı acentemizde saklıdır.",
  "Tur sırasında unutulan, kaybolan veya çalınan eşyalardan acentemiz sorumlu tutulamaz.",
  "Araçlar kişi sayısına göre tedarik edilir.",
  "Yerel otoritelerin izin vermediği gezi veya turlar yapılmaz; bundan acentemiz sorumlu tutulamaz.",
  "Yeterli katılımcıya ulaşılamazsa, en az 2 gün önce haber verilerek tur iptal edilebilir.",
  "Çocuk indirimi, 12 yaşını doldurmamış ve 2 yetişkinle aynı odada konaklayan çocuklar için geçerlidir.",
  "Tyana Turizm, aynı standartta olmak şartıyla otellerde değişiklik yapma hakkına sahiptir. Odaları oteller belirler.",
  "Üç kişilik odalarda 3. yatak standart yatak olmayabilir; açılır ek yatak verilebilir.",
  "Zorunlu seyahat sigortası için doğum tarihi ve T.C. kimlik numarası ibrazı zorunludur.",
  "Öngörülemeyen sebepler veya rehberin belirlediği saatlere uyulmaması nedeniyle yapılamayan gezilerden acentemiz sorumlu değildir.",
  "Rehberimiz gerekli gördüğü durumlarda programda değişiklik yapabilir.",
  "Bayram gibi yoğun dönemlerde farklı otellerde ve grup bölünerek konaklama yapılabilir.",
  "Sözlü beyanlar esas alınmaz; tur programındaki detaylar ve e-posta ile iletilen talepler esas alınır.",
  "Bu bilgiler paket tur sözleşmesinde yer alır; web sitesi ve sözleşme ayrılmaz bir bütündür.",
  "Mevsimsel değişiklikler, yol çalışmaları ve hava şartlarına göre programlarda değişiklik yapılabilir. En son yayınlanan program bir öncekini geçersiz kılar.",
];

export const cancelPolicy =
  "Tur tarihinden en az 5 iş günü önce bilgi vererek tur tarihinizi erteleyebilir veya ödemenizi iade alabilirsiniz. Uçaklı ve yurt dışı turlarda bu süre en az 30 iş günüdür. İadeler ödendiği biçimde yapılır; kredi kartı ödemelerinde komisyon ücretleri kesilerek kalan tutar iade edilir.";
