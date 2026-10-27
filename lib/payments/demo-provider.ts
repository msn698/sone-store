import { CURRENCIES } from "@/lib/currency";
import { shortId, sleep } from "@/lib/utils";
import { detectBrand, digitsOnly, last4 } from "./card";
import type { PaymentProvider, PaymentRequest, PaymentResult } from "./provider";

/** Stripe's published test numbers, so the template behaves like a Stripe test-mode store. */
export const TEST_CARDS = [
  { number: "4242 4242 4242 4242", outcome: "Succeeds" },
  { number: "4000 0025 0000 3155", outcome: "Asks for 3-D Secure (code 123456)" },
  { number: "4000 0000 0000 0002", outcome: "Declined" },
  { number: "4000 0000 0000 9995", outcome: "Insufficient funds" },
  { number: "4000 0000 0000 0069", outcome: "Expired card" },
  { number: "4000 0000 0000 0127", outcome: "Wrong security code" },
  { number: "4000 0000 0000 0119", outcome: "Processing error, retry works" },
  { number: "5555 5555 5555 4444", outcome: "Mastercard, succeeds" },
  { number: "3782 822463 10005", outcome: "Amex, succeeds (4-digit code)" },
] as const;

export const THREE_DS_CODE = "123456";
export const PAY_IN_4_MAX_USD = 300000;

const OUTCOMES: Record<string, Exclude<PaymentResult, { status: "succeeded" } | { status: "requires_action" }>> = {
  "4000000000000002": { status: "failed", code: "card_declined", message: "Your card was declined. Try another card, or call the number on the back of it." },
  "4000000000009995": { status: "failed", code: "insufficient_funds", message: "This card doesn't have enough funds for this order. Try another card." },
  "4000000000000069": { status: "failed", code: "expired_card", field: "expiry", message: "This card has expired. Check the expiry date or use another card." },
  "4000000000000127": { status: "failed", code: "incorrect_cvc", field: "cvc", message: "The security code doesn't match. It's the 3 digits on the back (4 on the front for Amex)." },
  "4000000000000119": { status: "failed", code: "processing_error", retryable: true, message: "We couldn't reach your bank, and nothing was charged. Try again." },
};

const THREE_DS = "4000002500003155";

export interface DemoOptions {
  latencyMs: () => number;
  forceFail: () => boolean;
}

// Challenges that have been issued and not yet answered.
const challenges = new Map<string, { brand: ReturnType<typeof detectBrand>; last4: string }>();

/** One extra failure on the processing-error card, then it goes through. */
const retried = new Set<string>();

export function createDemoProvider(opts: DemoOptions): PaymentProvider {
  const paymentId = () => `pay_${shortId(14).toLowerCase()}`;

  return {
    async authorize(req: PaymentRequest): Promise<PaymentResult> {
      await sleep(opts.latencyMs());
      if (opts.forceFail()) {
        return { status: "failed", code: "card_declined", message: "Declined by the demo panel's “Force payment failure” switch." };
      }
      switch (req.method) {
        case "card": {
          const number = digitsOnly(req.card?.number ?? "");
          const brand = detectBrand(number);
          const tail = last4(number);
          if (number === THREE_DS) {
            const challengeId = `chl_${shortId(10).toLowerCase()}`;
            challenges.set(challengeId, { brand, last4: tail });
            return { status: "requires_action", challengeId, brand, last4: tail };
          }
          const outcome = OUTCOMES[number];
          if (outcome) {
            if (outcome.code === "processing_error") {
              if (retried.has(number)) {
                retried.delete(number);
                return { status: "succeeded", paymentId: paymentId(), brand, last4: tail };
              }
              retried.add(number);
            }
            return outcome;
          }
          return { status: "succeeded", paymentId: paymentId(), brand, last4: tail };
        }
        case "pay-in-4": {
          const usd = req.amount / CURRENCIES[req.currency].rate;
          if (usd > PAY_IN_4_MAX_USD) {
            return { status: "failed", code: "amount_too_large", message: "Pay in 4 covers orders up to $3,000. Use a card for the rest, or split the order." };
          }
          return { status: "succeeded", paymentId: paymentId() };
        }
        case "cod":
          if (req.country !== "AE") {
            return { status: "failed", code: "method_unavailable", message: "Cash on delivery is only available in the UAE." };
          }
          return { status: "succeeded", paymentId: paymentId() };
        default:
          return { status: "succeeded", paymentId: paymentId() };
      }
    },

    async confirmChallenge(challengeId: string, code: string): Promise<PaymentResult> {
      await sleep(Math.min(900, opts.latencyMs()));
      const pending = challenges.get(challengeId);
      challenges.delete(challengeId);
      if (!pending || code !== THREE_DS_CODE) {
        return { status: "failed", code: "authentication_failed", message: "Your bank couldn't confirm it was you, so nothing was charged. Try again or use another card." };
      }
      return { status: "succeeded", paymentId: paymentId(), brand: pending.brand, last4: pending.last4 };
    },
  };
}
