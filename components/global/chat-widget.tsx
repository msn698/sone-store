"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { IconArrowRight, IconChat, IconClose } from "@/components/icons";
import { STAGES, stageIndex } from "@/lib/orders/timeline";
import { contact } from "@/lib/services";
import { useStore } from "@/lib/store";
import { useUi } from "@/lib/ui";
import { cn } from "@/lib/utils";

type Action = { label: string; href?: string; say?: string };
type Msg = { id: number; from: "bot" | "me"; text: string; actions?: Action[] };
type Awaiting = null | "order" | "email" | "handoff-message";

let nextId = 1;
const bot = (text: string, actions?: Action[]): Msg => ({ id: nextId++, from: "bot", text, actions });

const GREETING = bot("Hi, I'm the Sone helper. I can find an order, explain returns and warranty, or help you choose. For anything else I'll pass you to a person in the lab.", [
  { label: "Where's my order?", say: "Where's my order?" },
  { label: "Start a return", say: "How do returns work?" },
  { label: "Headphones for travel", say: "Which headphones for travel?" },
  { label: "Talk to a person", say: "I'd like to talk to a person" },
]);

/** Scripted support chat. Answers locally; anything it can't answer becomes a ticket through the contact adapter. */
export function ChatWidget() {
  const open = useUi((s) => s.panel === "chat");
  const openPanel = useUi((s) => s.open);
  const close = useUi((s) => s.close);
  const reduce = useReducedMotion();
  const [msgs, setMsgs] = useState<Msg[]>([GREETING]);
  const [typing, setTyping] = useState(false);
  const [awaiting, setAwaiting] = useState<Awaiting>(null);
  const [handoff, setHandoff] = useState<{ email?: string; message?: string }>({});
  const [text, setText] = useState("");
  const log = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    log.current?.scrollTo({ top: log.current.scrollHeight, behavior: reduce ? "auto" : "smooth" });
  }, [msgs, typing, reduce]);
  useEffect(() => {
    if (open) setTimeout(() => input.current?.focus(), 50);
  }, [open]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, close]);

  const reply = (m: Msg | Msg[], delay = 700 + Math.random() * 500) => {
    setTyping(true);
    setTimeout(() => {
      setTyping(false);
      setMsgs((prev) => [...prev, ...(Array.isArray(m) ? m : [m])]);
    }, delay);
  };

  const orderStatus = (id: string) => {
    const s = useStore.getState();
    const o = s.orders.find((x) => x.id === id);
    if (!o) return bot(`I can't find ${id} on this device. Check the number in your confirmation email, or track it with your email address.`, [{ label: "Open tracking", href: "/track/" }]);
    if (o.cancelledAt) return bot(`${o.id} was cancelled and refunded.`);
    const stage = STAGES[stageIndex(o)];
    return bot(`${o.id}: ${stage.label.toLowerCase()}. ${stage.detail}`, [{ label: "See the full timeline", href: `/track/?order=${o.id}&email=${encodeURIComponent(o.email)}` }]);
  };

  const respond = async (raw: string) => {
    const t = raw.toLowerCase();
    const id = raw.toUpperCase().match(/SN-?([A-Z0-9]{6})/);

    if (awaiting === "email") {
      if (!/^\S+@\S+\.\S+$/.test(raw.trim())) return reply(bot("That doesn't look like an email address. Try again, like name@example.com."));
      setHandoff((h) => ({ ...h, email: raw.trim() }));
      setAwaiting("handoff-message");
      return reply(bot("Thanks. What should the team know? One message is enough; they'll reply by email."));
    }
    if (awaiting === "handoff-message") {
      setAwaiting(null);
      setTyping(true);
      try {
        const r = await contact.send({ topic: "product", name: "Chat visitor", email: handoff.email ?? "", message: raw });
        setTyping(false);
        setMsgs((p) => [...p, bot(`Done. Ticket ${r.ticket} is with the team; expect a reply at ${handoff.email} within ${r.replyWithinHours} hours.`)]);
      } catch (e) {
        setTyping(false);
        setMsgs((p) => [...p, bot(`That didn't send: ${(e as Error).message} You can also use the contact form.`, [{ label: "Contact form", href: "/contact/" }])]);
      }
      return;
    }
    if (id) {
      setAwaiting(null);
      return reply(orderStatus(`SN-${id[1]}`));
    }
    if (awaiting === "order") {
      setAwaiting(null);
      return reply(bot("Order numbers start with SN- and have six letters or numbers after it, like SN-DEMO01. Try again, or use tracking with your email.", [{ label: "Open tracking", href: "/track/" }]));
    }
    if (/(person|human|agent|someone|staff|real)/.test(t)) {
      setAwaiting("email");
      return reply(bot("Sure. What email should they reply to?"));
    }
    if (/(order|track|where|parcel|package|arrive)/.test(t)) {
      const s = useStore.getState();
      const mine = s.session ? s.orders.filter((o) => o.email === s.session) : [];
      if (mine.length) return reply(orderStatus(mine[0].id));
      setAwaiting("order");
      return reply(bot("What's your order number? It starts with SN-, and it's in your confirmation email."));
    }
    if (/(return|refund|send.*back|exchange)/.test(t))
      return reply(bot("Returns are free for 30 days from delivery, opened or not. Pick the items, print the label, and you're refunded 3 business days after it reaches us. Choose store credit and we add 10%.", [{ label: "Start a return", href: "/returns/" }]));
    if (/(warrant|broken|fault|repair|crackl|not work|dead)/.test(t))
      return reply(bot("Everything has a two-year warranty, three if you register it. Tell us what's happening with photos and the serial number, and we'll repair or replace it.", [
        { label: "Warranty claim", href: "/contact/?topic=warranty" },
        { label: "Register a product", href: "/support/#warranty" },
      ]));
    if (/(ship|deliver|postage|how long|cost)/.test(t))
      return reply(bot("Standard shipping is free over $150. Order before 14:00 Rotterdam time and it leaves the same business day. Each product page shows delivery dates for your country."));
    if (/(travel|plane|flight|commute|train|noise)/.test(t))
      return reply(bot("H/40: cancelling that re-measures the seal around your ears, 60 hours of battery, folds into a hard case. If size matters most, H/28 folds into a coat pocket.", [
        { label: "H/40", href: "/product/h40/" },
        { label: "H/28", href: "/product/h28/" },
      ]));
    if (/(earbud|run|gym|sport|workout)/.test(t)) return reply(bot("E/12: IPX5, four tip sizes and a fit test in the app. 8 hours per charge, 24 more in the case.", [{ label: "E/12", href: "/product/e12/" }]));
    if (/(speaker|party|beach|outdoor|pool)/.test(t)) return reply(bot("S/80 Field is IP67 and floats. For a room, a pair of S/120 Monitors.", [{ label: "S/80 Field", href: "/product/s80-field/" }, { label: "S/120", href: "/product/s120-monitor/" }]));
    if (/(cash|cod|pay)/.test(t)) return reply(bot("We take cards, express wallets, PayPal and pay in 4. Cash on delivery is available for UAE addresses."));
    if (/^(hi|hello|hey|salam|hola)\b/.test(t)) return reply(bot("Hello. What can I help with?"));
    return reply(bot("I don't know that one yet. Want me to pass it to a person in the lab?", [{ label: "Yes, pass it on", say: "I'd like to talk to a person" }]));
  };

  const send = (raw: string) => {
    if (!raw.trim()) return;
    setMsgs((p) => [...p, { id: nextId++, from: "me", text: raw.trim() }]);
    setText("");
    void respond(raw);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => (open ? close() : openPanel("chat"))}
        aria-label={open ? "Close chat" : "Chat with us"}
        aria-expanded={open}
        className="no-print fixed bottom-4 right-4 z-40 inline-flex size-13 items-center justify-center rounded-full bg-act text-act-ink shadow-[0_12px_30px_-10px_rgb(0_0_0/0.5)] transition-[scale] hover:scale-105 active:scale-95 sm:bottom-6 sm:right-6"
        style={{ width: 52, height: 52 }}
      >
        {open ? <IconClose /> : <IconChat />}
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            role="dialog"
            aria-modal="false"
            aria-label="Chat with Sone"
            initial={reduce ? { opacity: 0 } : { opacity: 0, y: 16, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={reduce ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.98 }}
            transition={{ type: "spring", stiffness: 420, damping: 32 }}
            className="no-print fixed bottom-20 right-4 z-40 flex h-[min(560px,72vh)] w-[min(380px,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden rounded-2xl border border-line bg-surface shadow-[0_30px_60px_-24px_rgb(0_0_0/0.45)] sm:bottom-24 sm:right-6"
          >
            <div className="flex items-center justify-between border-b border-line px-4 py-3">
              <div>
                <p className="font-medium">Sone help</p>
                <p className="flex items-center gap-1.5 text-[0.78rem] text-ink-2">
                  <span className="size-1.5 rounded-full bg-ok" aria-hidden="true" /> Instant answers · people reply within a day
                </p>
              </div>
              <button type="button" onClick={close} aria-label="Close chat" className="rounded-full p-2 hover:bg-well">
                <IconClose size={18} />
              </button>
            </div>
            <div ref={log} role="log" aria-live="polite" className="flex-1 space-y-3 overflow-y-auto px-4 py-4" data-lenis-prevent="">
              {msgs.map((m) => (
                <div key={m.id} className={cn("flex flex-col gap-2", m.from === "me" ? "items-end" : "items-start")}>
                  <p className={cn("max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[0.9rem] leading-snug", m.from === "me" ? "rounded-br-md bg-act text-act-ink" : "rounded-bl-md bg-well text-ink")}>{m.text}</p>
                  {m.actions && (
                    <div className="flex flex-wrap gap-1.5">
                      {m.actions.map((a) =>
                        a.href ? (
                          <Link key={a.label} href={a.href} onClick={close} className="inline-flex items-center gap-1 rounded-full border border-line-strong px-3 py-1.5 text-[0.8rem] hover:border-ink">
                            {a.label} <IconArrowRight size={12} />
                          </Link>
                        ) : (
                          <button key={a.label} type="button" onClick={() => send(a.say ?? a.label)} className="rounded-full border border-line-strong px-3 py-1.5 text-[0.8rem] hover:border-ink">
                            {a.label}
                          </button>
                        ),
                      )}
                    </div>
                  )}
                </div>
              ))}
              {typing && (
                <div className="flex w-fit items-center gap-1 rounded-2xl rounded-bl-md bg-well px-3.5 py-3" aria-label="Sone help is typing">
                  {[0, 1, 2].map((i) => (
                    <span key={i} className="size-1.5 animate-bounce rounded-full bg-ink-3 motion-reduce:animate-none" style={{ animationDelay: `${i * 120}ms` }} />
                  ))}
                </div>
              )}
            </div>
            <form
              className="flex gap-2 border-t border-line p-3"
              onSubmit={(e: FormEvent) => {
                e.preventDefault();
                send(text);
              }}
            >
              <label htmlFor="chat-input" className="sr-only">
                Message
              </label>
              <input
                ref={input}
                id="chat-input"
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={awaiting === "order" ? "SN-…" : awaiting === "email" ? "name@example.com" : "Ask about orders, returns, products…"}
                type={awaiting === "email" ? "email" : "text"}
                autoComplete={awaiting === "email" ? "email" : "off"}
                enterKeyHint="send"
                className="ctl min-h-11 py-2"
              />
              <button type="submit" aria-label="Send" className="inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-ctl)] bg-act text-act-ink disabled:opacity-40" disabled={!text.trim()}>
                <IconArrowRight size={18} />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
