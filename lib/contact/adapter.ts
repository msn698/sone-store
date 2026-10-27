import { shortId, sleep } from "@/lib/utils";

export type ContactTopic = "order" | "product" | "warranty" | "wholesale" | "press";

export interface ContactMessage {
  topic: ContactTopic;
  name: string;
  email: string;
  message: string;
  orderId?: string;
  serial?: string;
  company?: string;
  volume?: string;
  outlet?: string;
  attachments?: { name: string; size: number; type: string }[];
}

export class ContactError extends Error {
  constructor(
    message: string,
    public kind: "network" | "rate-limit",
    public retryInSeconds?: number,
  ) {
    super(message);
  }
}

/**
 * Swap this for a real endpoint (Formspree, Resend, your own API). The form only
 * needs `send` to resolve with a ticket or throw a ContactError.
 */
export interface ContactAdapter {
  send(msg: ContactMessage): Promise<{ ticket: string; replyWithinHours: number }>;
}

export const RATE_LIMIT = { count: 3, windowMs: 60_000 };

export function createDemoContactAdapter(opts: {
  latencyMs: () => number;
  forceFail: () => boolean;
  now?: () => number;
}): ContactAdapter {
  const sent: number[] = [];
  const now = opts.now ?? Date.now;
  return {
    async send(msg) {
      const t = now();
      while (sent.length && t - sent[0] > RATE_LIMIT.windowMs) sent.shift();
      if (sent.length >= RATE_LIMIT.count) {
        const wait = Math.ceil((RATE_LIMIT.windowMs - (t - sent[0])) / 1000);
        throw new ContactError(`That's ${RATE_LIMIT.count} messages in a minute. Wait ${wait} seconds and send again.`, "rate-limit", wait);
      }
      await sleep(opts.latencyMs());
      if (opts.forceFail() || /\+fail@/i.test(msg.email)) {
        throw new ContactError("Your message didn't send because the connection dropped. Nothing was lost: press Send again.", "network");
      }
      sent.push(now());
      const hours = msg.topic === "order" || msg.topic === "warranty" ? 4 : 24;
      return { ticket: `T-${shortId(6)}`, replyWithinHours: hours };
    },
  };
}
