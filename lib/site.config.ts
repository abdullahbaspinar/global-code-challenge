/**
 * Her yıl değişen bilgiler yalnızca burada durur.
 *
 * null bırakılan alanlar sitede "Yakında açıklanacak" olarak görünür.
 * applyUrl dolunca bütün ana butonlar kendiliğinden "Hemen Başvur" olur.
 */
export type LocalizedDate = { tr: string; en: string } | null;

export const site = {
  year: "2027",
  // Başvuru formunun adresi; "Hemen Başvur" düğmeleri buraya gider. Form, dönem dışında kendi duyurusunu gösterir.
  applyUrl: `${process.env.NEXT_PUBLIC_BASE_PATH ?? ""}/basvuru` as string | null,

  // Başvuru formu (/basvuru) yanıtları buraya yazar. Firebase konsolundaki web uygulaması
  // ayarından üç değer yeterli; null iken form görünür ama gönderilemez.
  // Web API anahtarı gizli değildir (her Firebase sitesinde görünür); erişimi firebase/firestore.rules sınırlar.
  // appId ve recaptchaKey birlikte doluysa form her başvuruda App Check doğrulaması yapar
  // (reCAPTCHA; görünmez, kullanıcıya soru sormaz). recaptchaKey boşken doğrulama gönderilmez.
  firebase: {
    apiKey: "AIzaSyDUdLiAQ-ZtwV_nHdR1AMI4tSENaDiuV4c",
    projectId: "global-code-2027",
    appId: "1:932243882172:web:430ab698f138c1a3b250b9",
    recaptchaKey: "6LdCik8uAAAAAAQE6mQigi4ax4JgGJVXwFdqKnve",
  } as { apiKey: string; projectId: string; appId?: string; recaptchaKey?: string | null } | null,
  guideUrl: null as string | null,
  // KVKK aydınlatma metninin adresi; dolunca başvuru formundaki onay kutusu bu metne bağlantı verir.
  privacyUrl: null as string | null,

  // Şartname R3, "Yarışma Takvimi" sayfası
  dates: {
    apply: { tr: "11 Ocak – 12 Şubat 2027", en: "January 11 – February 12, 2027" } as LocalizedDate,
    applyFirst: { tr: "11 Ocak 2027", en: "January 11, 2027" } as LocalizedDate,
    applyLast: { tr: "12 Şubat 2027", en: "February 12, 2027" } as LocalizedDate,
    exam: { tr: "27–28 Şubat 2027", en: "February 27–28, 2027" } as LocalizedDate,
    results: { tr: "5 Mart 2027", en: "March 5, 2027" } as LocalizedDate,
    project: { tr: "8 Mart – 7 Mayıs 2027", en: "March 8 – May 7, 2027" } as LocalizedDate,
    final: { tr: "29 Mayıs 2027", en: "May 29, 2027" } as LocalizedDate,
  },
  // Takvimdeki beş durağın ilk ve son günü (YYYY-AA-GG); "devam ediyor / tamamlandı / N gün kaldı" bunlardan hesaplanır.
  // Yukarıdaki yazılı tarihler değişirse burası da güncellenmeli.
  timeline: [
    ["2027-01-11", "2027-02-12"],
    ["2027-02-27", "2027-02-28"],
    ["2027-03-05", "2027-03-05"],
    ["2027-03-08", "2027-05-07"],
    ["2027-05-29", "2027-05-29"],
  ] as [string, string][],

  // Başvuruların açıldığı gün; bu güne kadar sitede "yakında başlıyor" yazar (YYYY-AA-GG)
  applyOpens: "2027-01-11" as string | null,
  // Geri sayım için son başvuru günü (YYYY-AA-GG)
  applyDeadline: "2027-02-12" as string | null,

  // Şartnamede tutar yok ("sürpriz ödüller"); tutarlar ve toplam kullanıcının verdiği rakamlardır.
  prizes: { total: 180000, first: 40000, second: 30000, third: 20000 },
  // Finale kalan takımın alması gereken eğitim seti (takım başına, TL)
  kitFee: 10000,
  // Birinci aşamadan finale kalan takım sayısı
  finalists: 20,

  // İlk üç takımın sürpriz ödülü (1., 2., 3.). null iken sitede kapalı hediye paketi
  // görünür; doldurulunca paket açılır ve ödül içinden çıkar.
  // Örnek: gifts: [{ tr: "VR gözlük", en: "VR headset" }, null, null]
  gifts: [null, null, null] as LocalizedDate[],

  academyUrl: "https://www.serceakademi.com",
  email: "info@serceakademi.com",
  // Tüneldeki laptopun ekranından büyüyerek çıkan görsel (public/ altında yol). Boşken logo gösterilir.
  heroScreen: null as string | null,
  // Aşama kartlarının görselleri. exam boşken sitede çizilen sınav sahnesi kullanılır.
  stageArt: { exam: null as string | null, festival: "/stage/festival.webp" as string | null },
  phone: "+90 537 303 18 38",
  social: {
    Instagram: "https://www.instagram.com/serceakademi/",
    LinkedIn: "https://www.linkedin.com/company/serceteknoloji/",
    Facebook: "https://www.facebook.com/serceakademi/",
  },
  products: {
    "Serçe Akademi": "https://www.serceakademi.com/",
    E12: "https://www.e12.com.tr/",
    EduTalkinn: "https://edutalkin.com/",
  },
};
