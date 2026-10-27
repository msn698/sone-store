"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AnimatePresence, motion } from "motion/react";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState, type DragEvent } from "react";
import { useForm } from "react-hook-form";
import { IconAlert, IconCheck, IconClose, IconFile, IconUpload } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Checkbox, Counter, FieldError, SelectField, TextAreaField, TextField } from "@/components/ui/field";
import { ContactError } from "@/lib/contact/adapter";
import { productBySlug } from "@/lib/catalog/products";
import { contact } from "@/lib/services";
import { useSessionUser, useStore } from "@/lib/store";
import { cn } from "@/lib/utils";
import { CONTACT_TOPICS, contactSchema, type ContactFormInput } from "@/lib/validation/schemas";

const MAX_FILES = 3;
const MAX_BYTES = 8 * 1024 * 1024;
const ACCEPT = ["image/jpeg", "image/png", "image/webp", "image/heic", "application/pdf"];

interface Attachment {
  file: File;
  url?: string;
}

export function ContactForm() {
  const sp = useSearchParams();
  const user = useSessionUser();
  const orders = useStore((s) => s.orders);
  const myOrders = user ? orders.filter((o) => o.email === user.email) : orders;
  const [files, setFiles] = useState<Attachment[]>([]);
  const [fileError, setFileError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const [sent, setSent] = useState<{ ticket: string; hours: number; email: string } | null>(null);
  const [failure, setFailure] = useState<ContactError | null>(null);
  const [wait, setWait] = useState(0);
  const banner = useRef<HTMLDivElement>(null);

  const product = productBySlug(sp.get("product") ?? "");
  const { register, handleSubmit, watch, formState, reset, setValue } = useForm<ContactFormInput>({
    resolver: zodResolver(contactSchema),
    mode: "onTouched",
    defaultValues: {
      topic: (sp.get("topic") as ContactFormInput["topic"]) ?? undefined,
      name: user?.name ?? "",
      email: user?.email ?? "",
      orderId: sp.get("order") ?? "",
      message: product ? `About ${product.model}: ` : "",
      website: "",
    },
  });
  const topic = watch("topic");
  const message = watch("message") ?? "";
  const e = formState.errors;

  useEffect(() => {
    if (user) {
      setValue("name", user.name);
      setValue("email", user.email);
    }
  }, [user, setValue]);

  // Countdown after hitting the rate limit.
  useEffect(() => {
    if (wait <= 0) return;
    const t = setTimeout(() => setWait((w) => w - 1), 1000);
    return () => clearTimeout(t);
  }, [wait]);

  // Free preview URLs when files change or the form unmounts.
  useEffect(() => () => files.forEach((f) => f.url && URL.revokeObjectURL(f.url)), [files]);

  const addFiles = (list: FileList | null) => {
    if (!list) return;
    setFileError(null);
    const next = [...files];
    for (const file of Array.from(list)) {
      if (next.length >= MAX_FILES) {
        setFileError(`You can attach up to ${MAX_FILES} files.`);
        break;
      }
      if (!ACCEPT.includes(file.type)) {
        setFileError(`${file.name} isn't a photo or PDF. Use JPG, PNG, WebP, HEIC or PDF.`);
        continue;
      }
      if (file.size > MAX_BYTES) {
        setFileError(`${file.name} is ${(file.size / 1024 / 1024).toFixed(1)} MB. Each file can be up to 8 MB.`);
        continue;
      }
      next.push({ file, url: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined });
    }
    setFiles(next);
  };

  const onDrop = (ev: DragEvent) => {
    ev.preventDefault();
    setDrag(false);
    addFiles(ev.dataTransfer.files);
  };

  const submit = handleSubmit(async (v) => {
    setFailure(null);
    // Honeypot filled: pretend it worked, send nothing.
    if (v.website) return setSent({ ticket: "T-000000", hours: 24, email: v.email });
    try {
      const r = await contact.send({
        topic: v.topic,
        name: v.name,
        email: v.email,
        message: v.message,
        orderId: v.orderId,
        serial: v.serial,
        company: v.company,
        volume: v.volume,
        outlet: v.outlet,
        attachments: files.map((f) => ({ name: f.file.name, size: f.file.size, type: f.file.type })),
      });
      setSent({ ticket: r.ticket, hours: r.replyWithinHours, email: v.email });
    } catch (err) {
      if (err instanceof ContactError) {
        setFailure(err);
        if (err.retryInSeconds) setWait(err.retryInSeconds);
        requestAnimationFrame(() => banner.current?.focus());
      } else throw err;
    }
  });

  if (sent)
    return (
      <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="grid gap-4 rounded-[var(--radius-tile)] bg-surface p-8" role="status">
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-ok text-white">
          <IconCheck />
        </span>
        <h2 className="display-s">Message sent</h2>
        <p className="text-ink-2">
          Your ticket is <span className="data text-ink">{sent.ticket}</span>. A person from the lab replies to {sent.email} within {sent.hours} hours, usually sooner on weekdays.
        </p>
        <p className="text-sm text-ink-3">Demo: nothing was emailed. The form went through the demo contact adapter in lib/contact.</p>
        <Button
          variant="secondary"
          className="w-fit"
          onClick={() => {
            setSent(null);
            setFiles([]);
            reset({ topic: undefined, name: user?.name ?? "", email: user?.email ?? "", message: "", website: "" });
          }}
        >
          Send another message
        </Button>
      </motion.div>
    );

  return (
    <form noValidate onSubmit={submit} className="grid gap-5" aria-describedby="contact-help">
      <p id="contact-help" className="text-sm text-ink-2">
        Every field is required unless it says optional.
      </p>
      <SelectField label="What's it about?" error={e.topic?.message} {...register("topic")}>
        <option value="">Choose a topic…</option>
        {CONTACT_TOPICS.map((t) => (
          <option key={t.id} value={t.id}>
            {t.label}
          </option>
        ))}
      </SelectField>

      <div className="grid gap-5 sm:grid-cols-2">
        <TextField label="Your name" autoComplete="name" error={e.name?.message} {...register("name")} />
        <TextField label="Email" type="email" autoComplete="email" inputMode="email" error={e.email?.message} {...register("email")} />
      </div>

      <AnimatePresence initial={false}>
        {topic === "order" && (
          <Reveal key="order">
            {myOrders.length ? (
              <SelectField label="Which order?" error={e.orderId?.message} {...register("orderId")}>
                <option value="">Choose an order…</option>
                {myOrders.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.id} · {new Date(o.createdAt).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} · {o.lines.map((l) => l.model).join(", ")}
                  </option>
                ))}
              </SelectField>
            ) : (
              <TextField label="Order number" hint="Starts with SN-, e.g. SN-7K2Q9M" autoCapitalize="characters" error={e.orderId?.message} {...register("orderId")} />
            )}
          </Reveal>
        )}
        {topic === "warranty" && (
          <Reveal key="warranty">
            <TextField label="Serial number" hint="Inside the headband or under the base, e.g. H40-2611-7KQ2" autoCapitalize="characters" spellCheck={false} error={e.serial?.message} {...register("serial")} />
          </Reveal>
        )}
        {topic === "wholesale" && (
          <Reveal key="wholesale">
            <div className="grid gap-5 sm:grid-cols-2">
              <TextField label="Shop or company" autoComplete="organization" error={e.company?.message} {...register("company")} />
              <SelectField label="Units per year" optional {...register("volume")}>
                <option value="">Choose…</option>
                <option>Under 50</option>
                <option>50 – 250</option>
                <option>250 – 1,000</option>
                <option>Over 1,000</option>
              </SelectField>
            </div>
          </Reveal>
        )}
        {topic === "press" && (
          <Reveal key="press">
            <TextField label="Publication or channel" error={e.outlet?.message} {...register("outlet")} />
          </Reveal>
        )}
      </AnimatePresence>

      <TextAreaField
        label="Message"
        hint={topic === "warranty" ? "What happens, and when? Photos of any damage help." : undefined}
        error={e.message?.message}
        aside={<Counter value={message.length} max={2000} />}
        {...register("message")}
      />

      <div className="grid gap-1.5">
        <span className="text-sm font-medium">
          Attachments <span className="font-normal text-ink-3">(optional)</span>
        </span>
        <p id="files-hint" className="text-[0.8rem] text-ink-2">
          Up to {MAX_FILES} photos or PDFs, 8 MB each.
        </p>
        <label
          onDragOver={(ev) => {
            ev.preventDefault();
            setDrag(true);
          }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
          className={cn(
            "flex cursor-pointer flex-col items-center justify-center gap-2 rounded-[10px] border border-dashed px-4 py-6 text-center text-sm transition-colors has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-trace",
            drag ? "border-trace bg-trace/5" : "border-line-strong hover:border-ink-3",
          )}
        >
          <IconUpload className="text-ink-2" />
          <span>
            <span className="font-medium underline underline-offset-4">Choose files</span> or drop them here
          </span>
          <input type="file" multiple accept={ACCEPT.join(",")} className="sr-only" aria-describedby="files-hint" onChange={(ev) => {
            addFiles(ev.target.files);
            ev.target.value = "";
          }} />
        </label>
        {fileError && <FieldError>{fileError}</FieldError>}
        {files.length > 0 && (
          <ul className="mt-2 grid grid-cols-3 gap-2 sm:grid-cols-4">
            {files.map((f, i) => (
              <li key={`${f.file.name}-${i}`} className="relative aspect-square overflow-hidden rounded-lg border border-line bg-surface">
                {f.url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={f.url} alt={f.file.name} className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full flex-col items-center justify-center gap-1 p-2 text-center text-[0.7rem] text-ink-2">
                    <IconFile />
                    <span className="line-clamp-2 break-all">{f.file.name}</span>
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setFiles(files.filter((_, j) => j !== i))}
                  aria-label={`Remove ${f.file.name}`}
                  className="absolute right-1 top-1 inline-flex size-7 items-center justify-center rounded-full bg-black/60 text-white"
                >
                  <IconClose size={14} />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Honeypot: hidden from people and assistive tech, bots fill it in. */}
      <div className="absolute -left-[9999px] h-px w-px overflow-hidden" aria-hidden="true">
        <label>
          Website
          <input tabIndex={-1} autoComplete="off" {...register("website")} />
        </label>
      </div>

      <Checkbox label="Use my details to reply to this message." description="We keep them for 12 months, then delete them. See the privacy notice." error={e.consent?.message} {...register("consent")} />

      {failure && (
        <div ref={banner} tabIndex={-1} role="alert" className="flex items-start gap-3 rounded-[10px] border border-fault/30 bg-fault-wash p-4 text-sm text-fault outline-none">
          <IconAlert size={18} className="mt-0.5 shrink-0" />
          <p className="flex-1">{failure.kind === "rate-limit" && wait > 0 ? `That's three messages in a minute. You can send again in ${wait} s.` : failure.message}</p>
        </div>
      )}

      <Button type="submit" size="lg" loading={formState.isSubmitting} loadingLabel="Sending" disabled={wait > 0} className="sm:w-fit">
        {failure?.kind === "network" ? "Send again" : "Send message"}
      </Button>
      <p className="text-[0.78rem] text-ink-3">
        Demo: an email containing <span className="data">+fail@</span> shows the failed-send state, and a fourth message within a minute shows the rate limit.
      </p>
    </form>
  );
}

function Reveal({ children }: { children: React.ReactNode }) {
  return (
    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
      <div className="pb-1">{children}</div>
    </motion.div>
  );
}
