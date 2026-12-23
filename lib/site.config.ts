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

  // Örnek: apply: { tr: "23 Şubat 2027", en: "February 23, 2027" }
  dates: {
    apply: null as LocalizedDate,
    exam: null as LocalizedDate,
    results: null as LocalizedDate,
    final: null as LocalizedDate,
  },

  // 2026 yarışmasından aktarıldı; yeni yıl için onaylanmalı.
  prizes: { total: 120000, first: 30000, second: 20000, third: 10000 },
  kitFee: 5000,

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
