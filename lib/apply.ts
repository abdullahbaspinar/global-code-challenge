import { site } from "./site.config";

/**
 * Başvuru formunun verisi. Sorular "Başvuru Formu Soruları (Sınavlı Sürüm, R3)" belgesindeki 17 sorudur;
 * ilçe, yarışmayı nereden duyduğu ve iki onay (eğitim seti, kişisel veriler) kullanıcı isteğiyle eklendi.
 */
export type Grade = "5" | "6" | "7";
export type Student = { name: string; grade: Grade | "" };
export type Application = {
  school: string;
  province: string;
  district: string;
  usesSerce: "yes" | "no" | "unknown" | "";
  mentorName: string;
  mentorEmail: string;
  mentorPhone: string;
  teamName: string;
  students: Student[];
  mediaConsent: "all" | "some" | "";
  heardFrom: HeardFrom | "";
};

export const HEARD_FROM = ["school", "colleague", "serce", "social", "email", "past", "other"] as const;
export type HeardFrom = (typeof HEARD_FROM)[number];

export const MAX_FILES = 5;
/** Seçilebilecek en büyük dosya: fotoğraflar gönderilirken küçültülür, PDF'ler olduğu gibi saklanır. */
export const MAX_IMAGE_BYTES = 15 * 1024 * 1024;
export const MAX_STORED_BYTES = 3 * 1024 * 1024;
const PART_BYTES = 700_000;
export const isAllowedFile = (f: File) => f.type === "application/pdf" || f.type.startsWith("image/");
export const isTooLarge = (f: File) => f.size > (f.type.startsWith("image/") ? MAX_IMAGE_BYTES : MAX_STORED_BYTES);

export const PROVINCES = [
  "Adana", "Adıyaman", "Afyonkarahisar", "Ağrı", "Aksaray", "Amasya", "Ankara", "Antalya", "Ardahan", "Artvin",
  "Aydın", "Balıkesir", "Bartın", "Batman", "Bayburt", "Bilecik", "Bingöl", "Bitlis", "Bolu", "Burdur",
  "Bursa", "Çanakkale", "Çankırı", "Çorum", "Denizli", "Diyarbakır", "Düzce", "Edirne", "Elazığ", "Erzincan",
  "Erzurum", "Eskişehir", "Gaziantep", "Giresun", "Gümüşhane", "Hakkâri", "Hatay", "Iğdır", "Isparta", "İstanbul",
  "İzmir", "Kahramanmaraş", "Karabük", "Karaman", "Kars", "Kastamonu", "Kayseri", "Kilis", "Kırıkkale", "Kırklareli",
  "Kırşehir", "Kocaeli", "Konya", "Kütahya", "Malatya", "Manisa", "Mardin", "Mersin", "Muğla", "Muş",
  "Nevşehir", "Niğde", "Ordu", "Osmaniye", "Rize", "Sakarya", "Samsun", "Siirt", "Sinop", "Sivas",
  "Şanlıurfa", "Şırnak", "Tekirdağ", "Tokat", "Trabzon", "Tunceli", "Uşak", "Van", "Yalova", "Yozgat", "Zonguldak",
];

const newId = () =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID().replace(/-/g, "")
    : Array.from({ length: 32 }, () => Math.floor(Math.random() * 16).toString(16)).join("");

const safeName = (name: string) => name.normalize("NFC").replace(/[^\p{L}\p{N}._-]+/gu, "_").slice(-80);

type Value =
  | { stringValue: string }
  | { integerValue: string }
  | { booleanValue: boolean }
  | { bytesValue: string }
  | { timestampValue: string }
  | { arrayValue: { values: Value[] } }
  | { mapValue: { fields: Record<string, Value> } };
const str = (v: string): Value => ({ stringValue: v });
const list = (values: Value[]): Value => ({ arrayValue: { values } });
const map = (fields: Record<string, Value>): Value => ({ mapValue: { fields } });

/** Fotoğrafı en uzun kenarı 2000 piksel olan bir JPEG'e çevirir; çevrilemeyen dosya olduğu gibi kalır. */
async function shrink(file: File): Promise<Blob> {
  if (!file.type.startsWith("image/")) return file;
  try {
    const bitmap = await createImageBitmap(file);
    const scale = Math.min(1, 2000 / Math.max(bitmap.width, bitmap.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(bitmap.width * scale);
    canvas.height = Math.round(bitmap.height * scale);
    const ctx = canvas.getContext("2d");
    if (!ctx) return file;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
    bitmap.close();
    const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.8));
    return blob && blob.size < file.size ? blob : file;
  } catch {
    return file;
  }
}

const base64 = (blob: Blob) =>
  new Promise<string>((done, fail) => {
    const reader = new FileReader();
    reader.onload = () => done(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => fail(reader.error);
    reader.readAsDataURL(blob);
  });

type Recaptcha = { ready: (cb: () => void) => void; execute: (key: string, o: { action: string }) => Promise<string> };

/**
 * App Check belirteci: reCAPTCHA isteğin gerçek siteden ve bir tarayıcıdan geldiğini doğrular, Firebase de
 * karşılığında kısa ömürlü bir belirteç verir. Zorunlu kılındığında belirteçsiz istekler reddedilir.
 */
async function appCheckToken(fb: NonNullable<typeof site.firebase>) {
  const key = fb.recaptchaKey;
  if (!key || !fb.appId) return null;
  const w = window as unknown as { grecaptcha?: { enterprise?: Recaptcha } };
  if (!w.grecaptcha?.enterprise) {
    await new Promise<void>((done, fail) => {
      const s = document.createElement("script");
      s.src = `https://www.google.com/recaptcha/enterprise.js?render=${key}`;
      s.onload = () => done();
      s.onerror = () => fail(new Error("recaptcha-load"));
      document.head.appendChild(s);
    });
  }
  const rc = w.grecaptcha?.enterprise;
  if (!rc) throw new Error("recaptcha-load");
  await new Promise<void>((done) => rc.ready(done));
  const recaptchaEnterpriseToken = await rc.execute(key, { action: "basvuru" });
  const res = await fetch(
    `https://firebaseappcheck.googleapis.com/v1/projects/${fb.projectId}/apps/${fb.appId}:exchangeRecaptchaEnterpriseToken?key=${fb.apiKey}`,
    { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ recaptchaEnterpriseToken }) },
  );
  if (!res.ok) throw new Error(`appcheck-${res.status}`);
  return ((await res.json()) as { token: string }).token;
}

/**
 * Önce izin formlarını, sonra başvuruyu Firestore'a yazar; dönen değer başvuru numarasıdır.
 * Dosyalar ücretsiz planda Storage kullanılamadığı için Firestore'da saklanır: her dosya en çok PART_BYTES
 * büyüklüğünde parçalara bölünür ve `applications/<id>/files/<dosya>-<parça>` belgelerine yazılır.
 * Firebase'in REST ucu kullanılır: siteye SDK eklenmez, erişimi firebase/firestore.rules sınırlar
 * (yalnızca yeni kayıt eklenebilir; okuma, değiştirme ve silme kapalıdır).
 */
export async function submitApplication(data: Application, files: File[], onProgress: (done: number, total: number) => void) {
  const fb = site.firebase;
  if (!fb) throw new Error("not-configured");
  const id = newId();
  const ref = id.slice(0, 8).toUpperCase();
  const students = data.students.filter((s) => s.name.trim() && s.grade);
  const docs = `https://firestore.googleapis.com/v1/projects/${fb.projectId}/databases/(default)/documents/applications`;
  const check = await appCheckToken(fb);
  const headers: Record<string, string> = { "Content-Type": "application/json", ...(check ? { "X-Firebase-AppCheck": check } : {}) };
  const post = (url: string, fields: Record<string, Value>) =>
    fetch(`${url}&key=${fb.apiKey}`, { method: "POST", headers, body: JSON.stringify({ fields }) });

  const paths: string[] = [];
  onProgress(0, files.length);
  for (const [i, file] of files.entries()) {
    const blob = await shrink(file);
    if (blob.size > MAX_STORED_BYTES) throw new Error("too-large");
    const type = blob === file ? file.type : "image/jpeg";
    const name = `${i + 1}-${safeName(blob === file ? file.name : file.name.replace(/\.[^.]*$/, "") + ".jpg")}`;
    const parts = Math.max(1, Math.ceil(blob.size / PART_BYTES));
    for (let part = 0; part < parts; part++) {
      const res = await post(`${docs}/${id}/files?documentId=${i + 1}-${part + 1}`, {
        name: str(name),
        type: str(type),
        size: { integerValue: String(blob.size) },
        file: { integerValue: String(i + 1) },
        part: { integerValue: String(part + 1) },
        parts: { integerValue: String(parts) },
        data: { bytesValue: await base64(blob.slice(part * PART_BYTES, (part + 1) * PART_BYTES)) },
      });
      if (!res.ok) throw new Error(`upload-${res.status}`);
    }
    paths.push(name);
    onProgress(i + 1, files.length);
  }

  const fields: Record<string, Value> = {
    ref: str(ref),
    submittedAt: { timestampValue: new Date().toISOString() },
    school: str(data.school.trim()),
    province: str(data.province),
    district: str(data.district.trim()),
    usesSerce: str(data.usesSerce),
    mentorName: str(data.mentorName.trim()),
    mentorEmail: str(data.mentorEmail.trim().toLowerCase()),
    mentorPhone: str(data.mentorPhone.replace(/\D/g, "")),
    teamName: str(data.teamName.trim()),
    studentCount: { integerValue: String(students.length) },
    students: list(students.map((s) => map({ name: str(s.name.trim()), grade: str(s.grade) }))),
    mediaConsent: str(data.mediaConsent),
    consentFiles: list(paths.map(str)),
    heardFrom: str(data.heardFrom),
    // Form, üç onay kutusu işaretlenmeden gönderilemez.
    kitAck: { booleanValue: true },
    privacyAck: { booleanValue: true },
  };
  const res = await post(`${docs}?documentId=${id}`, fields);
  if (!res.ok) throw new Error(`save-${res.status}`);
  return ref;
}
