import type { Currency } from "@/lib/currency";
import type { CardBrand } from "./card";

export type PaymentMethodId = "card" | "wallet" | "paypal" | "pay-in-4" | "cod" | "gift-card";

export interface CardInput {
  number: string;
  expiry: string;
  cvc: string;
  name: string;
}

export interface PaymentRequest {
  method: PaymentMethodId;
  /** Minor units of `currency`. */
  amount: number;
  currency: Currency;
  card?: CardInput;
  country?: string;
}

export type DeclineCode =
  | "card_declined"
  | "insufficient_funds"
  | "expired_card"
  | "incorrect_cvc"
  | "processing_error"
  | "authentication_failed"
  | "amount_too_large"
  | "method_unavailable";

export type PaymentResult =
  | { status: "succeeded"; paymentId: string; brand?: CardBrand; last4?: string }
  | { status: "requires_action"; challengeId: string; brand?: CardBrand; last4?: string }
  | { status: "failed"; code: DeclineCode; message: string; field?: "number" | "expiry" | "cvc"; retryable?: boolean };

/**
 * The seam a real integration replaces. A Stripe version would create a
 * PaymentIntent on your server and confirm it with Stripe.js here; the UI only
 * ever sees PaymentResult.
 */
export interface PaymentProvider {
  authorize(req: PaymentRequest): Promise<PaymentResult>;
  confirmChallenge(challengeId: string, code: string): Promise<PaymentResult>;
}
