import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import { Providers } from "@/components/site/providers";
import "./globals.css";
import { asset } from "@/lib/utils";

export const metadata: Metadata = {
  metadataBase: new URL("https://codechallenge.serceakademi.com"),
  title: "Serçe Tech Global Code Challenge",
  description:
    "5, 6 ve 7. sınıf öğrencileri için takım hâlinde teknoloji projesi yarışması. 2027 teması: Nitelikli Eğitim. E12 çevrim içi sınavı ve Ankara'da Final Festivali.",
  icons: { icon: asset("/logo/bird.svg") },
  openGraph: {
    title: "Serçe Tech Global Code Challenge",
    description: "2027 teması: Nitelikli Eğitim. Serçe Akademi ve TAGEV iş birliğiyle.",
    locale: "tr_TR",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: "#e8750e",
};

// İlk boyamadan önce çalışır; kayıtlı ya da sistem temasını uygular.
// Site açık temayla açılır; koyu tema yalnızca ziyaretçi düğmeyle seçtiyse uygulanır.
const themeScript = `try{if(localStorage.getItem("theme")==="dark")document.documentElement.classList.add("dark")}catch(e){}`;

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="tr" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
