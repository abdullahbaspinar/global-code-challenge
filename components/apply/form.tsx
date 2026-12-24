"use client";

import { ArrowLeft, Check, FileText, Loader2, Moon, Sun, Upload, X } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import { EASE, Heading, LiveRobot } from "@/components/site/primitives";
import { toggleTheme, useLang } from "@/components/site/providers";
import { applyContent } from "@/lib/apply-content";
import { HEARD_FROM, isAllowedFile, isTooLarge, MAX_FILES, PROVINCES, submitApplication, type Application, type Grade } from "@/lib/apply";
import { site } from "@/lib/site.config";
import { asset, cn } from "@/lib/utils";

type Phase = "soon" | "open" | "closed";
type Errors = Record<string, string>;
const GRADES: Grade[] = ["5", "6", "7"];
const EMPTY: Application = {
  school: "",
  province: "",
  district: "",
  usesSerce: "",
  mentorName: "",
  mentorEmail: "",
  mentorPhone: "",
  teamName: "",
  students: [0, 1, 2, 3].map(() => ({ name: "", grade: "" })),
  mediaConsent: "",
  heardFrom: "",
};
type Ack = "confirm" | "kitAck" | "privacyAck";
const at = (day: string, time: string) => new Date(`${day}T${time}+03:00`).getTime();
const input =
  "h-12 w-full rounded-2xl border-2 border-border bg-background px-4 text-base text-foreground outline-none transition-colors placeholder:text-muted-foreground focus:border-ring aria-[invalid=true]:border-red-600";

function Field({
  label,
  help,
  error,
  optional,
  children,
}: {
  label: string;
  help?: string;
  error?: string;
  optional?: string;
  children: (ids: { id: string; describedBy?: string; invalid: boolean }) => ReactNode;
}) {
  const id = useId();
  const describedBy = [help && `${id}-h`, error && `${id}-e`].filter(Boolean).join(" ") || undefined;
  return (
    <div data-invalid={error ? "" : undefined}>
      <label htmlFor={id} className="block font-bold">
        {label}
        {optional && <span className="ml-2 text-sm font-medium text-muted-foreground">{optional}</span>}
      </label>
      {help && (
        <p id={`${id}-h`} className="mt-1 text-[15px] leading-snug text-muted-foreground">
          {help}
        </p>
      )}
      <div className="mt-2">{children({ id, describedBy, invalid: !!error })}</div>
      {error && (
        <p id={`${id}-e`} role="alert" className="mt-1.5 text-[15px] font-semibold text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

/** Tek seçimli hap düğmeler; gerçek radyo girişleri olduğu için klavyeyle de çalışır. */
function Choice<T extends string>({
  legend,
  help,
  error,
  optional,
  options,
  value,
  onChange,
  onClear,
  name,
}: {
  legend: string;
  help?: string;
  error?: string;
  optional?: string;
  options: [T, string][];
  value: T | "";
  onChange: (v: T) => void;
  /** Verilirse seçili düğmeye yeniden basmak seçimi kaldırır (isteğe bağlı sorular için). */
  onClear?: () => void;
  name: string;
}) {
  return (
    <fieldset data-invalid={error ? "" : undefined}>
      <legend className="font-bold">
        {legend}
        {optional && <span className="ml-2 text-sm font-medium text-muted-foreground">{optional}</span>}
      </legend>
      {help && <p className="mt-1 text-[15px] leading-snug text-muted-foreground">{help}</p>}
      <div className="mt-2 flex flex-wrap gap-2">
        {options.map(([v, text]) => (
          <label key={v} className="cursor-pointer">
            <input type="radio" name={name} value={v} checked={value === v} onChange={() => onChange(v)} onClick={() => value === v && onClear?.()} className="peer sr-only" />
            <span className="inline-flex min-h-12 items-center rounded-full border-2 border-border bg-background px-5 font-semibold transition-colors peer-checked:border-navy peer-checked:bg-navy peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring dark:peer-checked:border-white dark:peer-checked:bg-white dark:peer-checked:text-navy">
              {text}
            </span>
          </label>
        ))}
      </div>
      {error && (
        <p role="alert" className="mt-1.5 text-[15px] font-semibold text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </fieldset>
  );
}

/** Onay kutusu; hata varken altında uyarı gösterir. */
function Tick({ checked, onChange, error, children }: { checked: boolean; onChange: (v: boolean) => void; error?: string; children: ReactNode }) {
  return (
    <div data-invalid={error ? "" : undefined}>
      <label className="flex cursor-pointer items-start gap-3">
        <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
        <span className="mt-0.5 flex size-7 shrink-0 items-center justify-center rounded-lg border-2 border-foreground/40 bg-background text-transparent transition-colors peer-checked:border-ground peer-checked:bg-ground peer-checked:text-white peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring">
          <Check className="size-5" strokeWidth={3.5} />
        </span>
        <span className="font-semibold">{children}</span>
      </label>
      {error && (
        <p role="alert" className="mt-1.5 text-[15px] font-semibold text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
    </div>
  );
}

function Section({ index, title, children }: { index: number; title: string; children: ReactNode }) {
  return (
    <motion.section
      className="rounded-[2rem] bg-card p-5 sm:p-8"
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.6, ease: EASE }}
    >
      <h2 className="flex items-center gap-3 text-2xl font-bold tracking-tight">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-ground text-base text-white">{index}</span>
        {title}
      </h2>
      <div className="mt-6 grid gap-6">{children}</div>
    </motion.section>
  );
}

function TopBar() {
  const { lang, toggleLang, t } = useLang();
  const a = applyContent[lang];
  const icon = "inline-flex size-11 shrink-0 items-center justify-center rounded-full transition-colors hover:bg-muted";
  return (
    <header className="mx-auto max-w-3xl px-3 pt-3">
      <div className="flex h-16 items-center gap-1 rounded-full border bg-background pr-2 pl-5">
        <a href={asset("/")} aria-label={t.ui.home} className="mr-auto shrink-0">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={asset("/logo/global-code-challenge.webp")} width={907} height={213} alt="" className="h-10 w-auto sm:h-11" />
        </a>
        <a href={asset("/")} className="hidden min-h-11 items-center gap-2 rounded-full px-4 text-[15px] font-semibold hover:bg-muted sm:inline-flex">
          <ArrowLeft className="size-4" />
          {a.back}
        </a>
        <button type="button" onClick={toggleLang} aria-label={t.ui.lang} className={cn(icon, "text-sm font-bold")}>
          {lang === "tr" ? "EN" : "TR"}
        </button>
        <button
          type="button"
          aria-label={t.ui.theme}
          className={icon}
          onClick={(e) => {
            const r = e.currentTarget.getBoundingClientRect();
            toggleTheme(r.left + r.width / 2, r.top + r.height / 2);
          }}
        >
          <Moon className="size-5 dark:hidden" />
          <Sun className="hidden size-5 dark:block" />
        </button>
      </div>
    </header>
  );
}

function Notice({ title, text, poses, children }: { title: string; text: string; poses: Parameters<typeof LiveRobot>[0]["poses"]; children?: ReactNode }) {
  return (
    <div className="mt-10 rounded-[2rem] bg-card p-6 text-center sm:p-12">
      <LiveRobot poses={poses} className="mx-auto h-48 w-40" />
      <h2 className="mt-4 text-3xl font-bold tracking-tight">{title}</h2>
      <p className="mx-auto mt-3 max-w-md text-lg leading-relaxed text-muted-foreground">{text}</p>
      {children}
    </div>
  );
}

export function ApplyForm() {
  const { lang } = useLang();
  const a = applyContent[lang];
  const [phase, setPhase] = useState<Phase>("soon");
  const [preview, setPreview] = useState(false);
  const [data, setData] = useState<Application>(EMPTY);
  const [files, setFiles] = useState<File[]>([]);
  const [acks, setAcks] = useState<Record<Ack, boolean>>({ confirm: false, kitAck: false, privacyAck: false });
  const setAck = (key: Ack, value: boolean) => {
    setAcks((x) => ({ ...x, [key]: value }));
    setErrors((x) => ({ ...x, [key]: "" }));
  };
  const [trap, setTrap] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [busy, setBusy] = useState<null | { done: number; total: number }>(null);
  const [failed, setFailed] = useState(false);
  const [doneRef, setDoneRef] = useState<string | null>(null);
  const form = useRef<HTMLFormElement>(null);
  const picker = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const now = Date.now();
    if (site.applyDeadline && now > at(site.applyDeadline, "23:59:59")) setPhase("closed");
    else if (!site.applyOpens || now >= at(site.applyOpens, "00:00:00")) setPhase("open");
    // Dönem açılmadan formu görmek için: /basvuru?onizleme=1
    setPreview(new URLSearchParams(window.location.search).has("onizleme"));
  }, []);

  const set = <K extends keyof Application>(key: K, value: Application[K]) => {
    setData((d) => ({ ...d, [key]: value }));
    setErrors((e) => ({ ...e, [key]: "" }));
  };
  const setStudent = (i: number, patch: Partial<Application["students"][number]>) => {
    setData((d) => ({ ...d, students: d.students.map((s, j) => (j === i ? { ...s, ...patch } : s)) }));
    setErrors((e) => ({ ...e, [`student${i}`]: "", files: "" }));
  };
  const count = data.students.filter((s) => s.name.trim() && s.grade).length;

  const addFiles = (picked: File[]) => {
    const problems: string[] = [];
    const ok = picked.filter((f) => {
      if (!isAllowedFile(f)) return problems.push(`${a.errors.fileType} ${f.name}`), false;
      if (isTooLarge(f)) return problems.push(`${a.errors.fileSize} ${f.name}`), false;
      return true;
    });
    const next = [...files, ...ok];
    if (next.length > MAX_FILES) problems.push(a.errors.fileMax);
    setFiles(next.slice(0, MAX_FILES));
    setErrors((e) => ({ ...e, files: problems.join(" ") }));
  };

  const validate = () => {
    const e: Errors = {};
    const need = (key: keyof Application, min = 1) => {
      const v = String(data[key]).trim();
      if (!v) e[key] = a.errors.required;
      else if (v.length < min) e[key] = a.errors.short;
    };
    need("school", 3);
    need("province");
    need("district", 2);
    need("mentorName", 3);
    need("teamName", 2);
    if (!data.mentorEmail.trim()) e.mentorEmail = a.errors.required;
    else if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.mentorEmail.trim())) e.mentorEmail = a.errors.email;
    if (!data.mentorPhone.trim()) e.mentorPhone = a.errors.required;
    else if (!/^(90)?0?5\d{9}$/.test(data.mentorPhone.replace(/\D/g, ""))) e.mentorPhone = a.errors.phone;
    data.students.forEach((s, i) => {
      const name = s.name.trim();
      if (i < 2 && (!name || !s.grade)) e[`student${i}`] = a.errors.required;
      else if (!!name !== !!s.grade) e[`student${i}`] = a.errors.pair;
      else if (name && name.length < 3) e[`student${i}`] = a.errors.short;
    });
    if (!data.mediaConsent) e.mediaConsent = a.errors.required;
    if (count >= 2 && files.length !== count) e.files = a.errors.fileCount(count);
    else if (!files.length) e.files = a.errors.required;
    (Object.keys(acks) as Ack[]).forEach((key) => {
      if (!acks[key]) e[key] = a.errors.confirm;
    });
    return e;
  };

  const onSubmit = async (ev: FormEvent) => {
    ev.preventDefault();
    if (busy) return;
    const e = validate();
    setErrors(e);
    setFailed(false);
    if (Object.values(e).some(Boolean)) {
      requestAnimationFrame(() => {
        const first = form.current?.querySelector<HTMLElement>("[data-invalid]");
        first?.scrollIntoView({ block: "center", behavior: "smooth" });
        first?.querySelector<HTMLElement>("input, select, button")?.focus({ preventScroll: true });
      });
      return;
    }
    if (trap) return setDoneRef("--------"); // gizli alanı dolduran bot: kayıt yapılmaz
    try {
      setBusy({ done: 0, total: files.length });
      setDoneRef(await submitApplication(data, files, (done, total) => setBusy({ done, total })));
      window.scrollTo({ top: 0 });
    } catch {
      setFailed(true);
    } finally {
      setBusy(null);
    }
  };

  const hasErrors = Object.values(errors).some(Boolean);
  const showForm = phase === "open" || (phase === "soon" && preview);

  return (
    <>
      <TopBar />
      <main className="mx-auto max-w-3xl px-5 pt-10 pb-24 md:pt-16">
        <Heading title={a.title} accent={a.accent} />

        {doneRef ? (
          <Notice title={a.doneTitle} text={a.doneText} poses={["cheer", "jump", "clap"]}>
            <p className="mt-6 font-semibold">{a.doneRef}</p>
            <p className="mt-1 font-mono text-4xl font-bold tracking-widest">{doneRef}</p>
            <p className="mx-auto mt-3 max-w-sm text-muted-foreground">{a.doneKeep}</p>
          </Notice>
        ) : !showForm ? (
          phase === "soon" ? (
            <Notice title={a.soonTitle} text={a.soonText(site.dates.applyFirst?.[lang] ?? "")} poses={["wave", "greet"]} />
          ) : (
            <Notice title={a.closedTitle} text={a.closedText} poses={["shrug", "think"]} />
          )
        ) : (
          <>
            <p className="mt-6 text-lg leading-relaxed text-muted-foreground md:text-xl md:leading-relaxed">{a.intro}</p>
            {phase === "soon" && <p className="mt-6 rounded-2xl bg-navy px-5 py-3 font-semibold text-white dark:bg-white/10">{a.preview}</p>}
            {!site.firebase && <p className="mt-3 rounded-2xl border-2 border-border px-5 py-3 font-semibold">{a.notReady}</p>}

            <form ref={form} onSubmit={onSubmit} noValidate className="mt-8 grid gap-5">
              <Section index={1} title={a.sections[0]}>
                <Field label={a.school[0]} help={a.school[1]} error={errors.school}>
                  {({ id, describedBy, invalid }) => (
                    <input id={id} className={input} value={data.school} onChange={(e) => set("school", e.target.value)} aria-describedby={describedBy} aria-invalid={invalid} autoComplete="organization" maxLength={200} />
                  )}
                </Field>
                <Field label={a.province} error={errors.province}>
                  {({ id, describedBy, invalid }) => (
                    <select id={id} className={cn(input, "appearance-none")} value={data.province} onChange={(e) => set("province", e.target.value)} aria-describedby={describedBy} aria-invalid={invalid}>
                      <option value="">{a.select}</option>
                      {PROVINCES.map((p) => (
                        <option key={p}>{p}</option>
                      ))}
                    </select>
                  )}
                </Field>
                <Field label={a.district} error={errors.district}>
                  {({ id, describedBy, invalid }) => (
                    <input id={id} className={input} value={data.district} onChange={(e) => set("district", e.target.value)} aria-describedby={describedBy} aria-invalid={invalid} maxLength={60} />
                  )}
                </Field>
                <Choice
                  name="usesSerce"
                  legend={a.usesSerce}
                  optional={a.optional}
                  value={data.usesSerce}
                  onChange={(v) => set("usesSerce", v)}
                  onClear={() => set("usesSerce", "")}
                  options={[["yes", a.usesSerceOptions.yes], ["no", a.usesSerceOptions.no], ["unknown", a.usesSerceOptions.unknown]]}
                />
              </Section>

              <Section index={2} title={a.sections[1]}>
                <Field label={a.mentorName} error={errors.mentorName}>
                  {({ id, describedBy, invalid }) => (
                    <input id={id} className={input} value={data.mentorName} onChange={(e) => set("mentorName", e.target.value)} aria-describedby={describedBy} aria-invalid={invalid} autoComplete="name" maxLength={120} />
                  )}
                </Field>
                <Field label={a.mentorEmail[0]} help={a.mentorEmail[1]} error={errors.mentorEmail}>
                  {({ id, describedBy, invalid }) => (
                    <input id={id} type="email" inputMode="email" className={input} value={data.mentorEmail} onChange={(e) => set("mentorEmail", e.target.value)} aria-describedby={describedBy} aria-invalid={invalid} autoComplete="email" maxLength={200} />
                  )}
                </Field>
                <Field label={a.mentorPhone[0]} help={a.mentorPhone[1]} error={errors.mentorPhone}>
                  {({ id, describedBy, invalid }) => (
                    <input id={id} type="tel" inputMode="tel" placeholder="05XX XXX XX XX" className={input} value={data.mentorPhone} onChange={(e) => set("mentorPhone", e.target.value.replace(/[^\d\s+]/g, ""))} aria-describedby={describedBy} aria-invalid={invalid} autoComplete="tel" maxLength={20} />
                  )}
                </Field>
              </Section>

              <Section index={3} title={a.sections[2]}>
                <Field label={a.teamName[0]} help={a.teamName[1]} error={errors.teamName}>
                  {({ id, describedBy, invalid }) => (
                    <input id={id} className={input} value={data.teamName} onChange={(e) => set("teamName", e.target.value)} aria-describedby={describedBy} aria-invalid={invalid} maxLength={120} />
                  )}
                </Field>
              </Section>

              <Section index={4} title={a.sections[3]}>
                {data.students.map((s, i) => {
                  const ordinal = a.ordinals[i];
                  const extra = i >= 2;
                  return (
                    <div key={i} data-invalid={errors[`student${i}`] ? "" : undefined} className={cn("grid gap-4", i && "border-t pt-6")}>
                      <Field label={a.studentName(ordinal)} help={extra ? a.studentEmpty(ordinal) : a.studentHelp} optional={extra ? a.optional : undefined}>
                        {({ id, describedBy }) => (
                          <input id={id} className={input} value={s.name} onChange={(e) => setStudent(i, { name: e.target.value })} aria-describedby={describedBy} aria-invalid={!!errors[`student${i}`]} maxLength={120} />
                        )}
                      </Field>
                      <Choice
                        name={`grade${i}`}
                        legend={a.studentGrade(ordinal)}
                        optional={extra ? a.optional : undefined}
                        value={s.grade}
                        onChange={(grade) => setStudent(i, { grade })}
                        onClear={extra ? () => setStudent(i, { grade: "" }) : undefined}
                        options={GRADES.map((g) => [g, a.grade(g)])}
                        error={errors[`student${i}`]}
                      />
                    </div>
                  );
                })}
              </Section>

              <Section index={5} title={a.sections[4]}>
                <Choice
                  name="mediaConsent"
                  legend={a.media[0]}
                  help={a.media[1]}
                  value={data.mediaConsent}
                  onChange={(v) => set("mediaConsent", v)}
                  options={[["all", a.mediaOptions.all], ["some", a.mediaOptions.some]]}
                  error={errors.mediaConsent}
                />
                <div data-invalid={errors.files ? "" : undefined}>
                  <p className="font-bold">{a.files[0]}</p>
                  <p className="mt-1 text-[15px] leading-snug text-muted-foreground">{a.files[1]}</p>
                  <p className="mt-1 text-[15px] font-semibold">{a.filesLimit}</p>
                  {files.length > 0 && (
                    <ul className="mt-3 grid gap-2">
                      {files.map((f, i) => (
                        <li key={`${f.name}-${i}`} className="flex items-center gap-3 rounded-2xl border-2 border-border bg-background py-1.5 pr-1.5 pl-4">
                          <FileText aria-hidden className="size-5 shrink-0 text-muted-foreground" />
                          <span className="min-w-0 flex-1 truncate font-semibold">{f.name}</span>
                          <span className="shrink-0 text-sm text-muted-foreground">{(f.size / 1024 / 1024).toFixed(1)} MB</span>
                          <button type="button" aria-label={`${a.filesRemove}: ${f.name}`} onClick={() => setFiles((l) => l.filter((_, j) => j !== i))} className="inline-flex size-10 shrink-0 items-center justify-center rounded-full hover:bg-muted">
                            <X className="size-5" />
                          </button>
                        </li>
                      ))}
                    </ul>
                  )}
                  <input
                    ref={picker}
                    type="file"
                    multiple
                    accept="application/pdf,image/*"
                    className="sr-only"
                    tabIndex={-1}
                    aria-hidden
                    onChange={(e) => {
                      addFiles(Array.from(e.target.files ?? []));
                      e.target.value = "";
                    }}
                  />
                  <button
                    type="button"
                    disabled={files.length >= MAX_FILES}
                    onClick={() => picker.current?.click()}
                    className="mt-3 inline-flex min-h-12 items-center gap-2 rounded-full border-2 border-navy px-6 font-bold transition-colors hover:bg-navy hover:text-white disabled:opacity-50 dark:border-white dark:hover:bg-white dark:hover:text-navy"
                  >
                    <Upload className="size-5" />
                    {a.filesPick}
                    <span className="font-medium opacity-80">
                      {files.length} / {count >= 2 ? count : MAX_FILES}
                    </span>
                  </button>
                  {errors.files && (
                    <p role="alert" className="mt-2 text-[15px] font-semibold text-red-700 dark:text-red-400">
                      {errors.files}
                    </p>
                  )}
                </div>
              </Section>

              {/* Botlar için gizli alan; insanlar görmez ve doldurmaz. */}
              <div aria-hidden className="absolute -left-[9999px] size-px overflow-hidden">
                <label>
                  Website
                  <input tabIndex={-1} autoComplete="off" value={trap} onChange={(e) => setTrap(e.target.value)} />
                </label>
              </div>

              <Section index={6} title={a.sections[5]}>
                <Choice
                  name="heardFrom"
                  legend={a.heard}
                  optional={a.optional}
                  value={data.heardFrom}
                  onChange={(v) => set("heardFrom", v)}
                  onClear={() => set("heardFrom", "")}
                  options={HEARD_FROM.map((k) => [k, a.heardOptions[k]])}
                />
                <div className="grid gap-4 border-t pt-6">
                  <Tick checked={acks.confirm} onChange={(v) => setAck("confirm", v)} error={errors.confirm}>
                    {a.confirm}
                  </Tick>
                  <Tick checked={acks.kitAck} onChange={(v) => setAck("kitAck", v)} error={errors.kitAck}>
                    {a.kitAck}
                  </Tick>
                  <Tick checked={acks.privacyAck} onChange={(v) => setAck("privacyAck", v)} error={errors.privacyAck}>
                    {a.privacyAck[0]}
                    {site.privacyUrl ? (
                      <a href={site.privacyUrl} target="_blank" rel="noreferrer" className="underline underline-offset-4">
                        {a.privacyAck[1]}
                      </a>
                    ) : (
                      a.privacyAck[1]
                    )}
                    {a.privacyAck[2]}
                  </Tick>
                  <p className="text-[15px] leading-relaxed text-muted-foreground">{a.privacy}</p>
                </div>
              </Section>

              <div>
                <button
                  type="submit"
                  disabled={!!busy || !site.firebase}
                  className="inline-flex min-h-14 w-full items-center justify-center gap-3 rounded-full bg-ground px-8 text-lg font-bold text-white transition-[scale,opacity] active:scale-[0.98] disabled:opacity-60 sm:w-auto"
                >
                  {busy && <Loader2 className="size-5 animate-spin" />}
                  {busy ? (busy.done < busy.total ? a.uploading(busy.done, busy.total) : a.saving) : a.submit}
                </button>
                <p aria-live="polite" className="mt-3 font-semibold text-red-700 dark:text-red-400">
                  {failed ? a.failed : hasErrors ? a.fix : ""}
                </p>
              </div>
            </form>
          </>
        )}
      </main>
    </>
  );
}
