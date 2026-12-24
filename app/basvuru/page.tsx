import type { Metadata } from "next";
import { ApplyForm } from "@/components/apply/form";

export const metadata: Metadata = {
  title: "Başvuru Formu · Serçe Tech Global Code Challenge",
  description: "Serçe Tech Global Code Challenge 2027 takım başvuru formu. Başvuruyu danışman öğretmen yapar.",
  robots: { index: false },
};

export default function Page() {
  return <ApplyForm />;
}
