/**
 * Her yıl değişen bilgiler yalnızca burada durur.
 *
 * null bırakılan alanlar sitede "Yakında açıklanacak" olarak görünür.
 * applyUrl dolunca bütün ana butonlar kendiliğinden "Hemen Başvur" olur.
 */
export type LocalizedDate = { tr: string; en: string } | null;

export const site = {
  year: "2027",
  applyUrl: null as string | null,
  guideUrl: null as string | null,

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
