import type { ColourwayId } from "@/lib/catalog/types";
import type { Currency } from "@/lib/currency";
import type { PaymentMethodId } from "@/lib/payments/provider";
import type { CardBrand } from "@/lib/payments/card";
import type { Totals } from "@/lib/pricing";
import type { CountryCode, ShippingSpeed } from "@/lib/shipping";

export interface Address {
  name: string;
  line1: string;
  line2?: string;
  city: string;
  region?: string;
  postcode?: string;
  country: CountryCode;
  phone: string;
}

export interface GiftCardDetails {
  amountUsd: number;
  design: string;
  recipientName: string;
  recipientEmail: string;
  sendOn: string;
  message?: string;
}

export interface OrderLine {
  key: string;
  slug: string;
  name: string;
  model: string;
  colourway: ColourwayId;
  variantId?: string;
  variantLabel?: string;
  qty: number;
  /** Minor units of the order currency. */
  unit: number;
  gift?: GiftCardDetails;
  /** Code issued for a purchased gift card. */
  giftCode?: string;
}

export type ReturnReason = "changed-mind" | "fit" | "fault" | "wrong-item" | "arrived-damaged" | "other";

export interface ReturnRequest {
  rma: string;
  createdAt: string;
  lines: { key: string; qty: number }[];
  reason: ReturnReason;
  note?: string;
  refundTo: "original" | "store-credit";
  /** Minor units of the order currency. */
  refund: number;
  /** Gift card code issued when the refund goes to store credit. */
  creditCode?: string;
}

export interface Order {
  id: string;
  createdAt: string;
  email: string;
  address?: Address;
  method?: ShippingSpeed;
  deliveryFrom?: string;
  deliveryTo?: string;
  payment: { method: PaymentMethodId; brand?: CardBrand; last4?: string; paymentId: string };
  currency: Currency;
  totals: Totals;
  lines: OrderLine[];
  promoCode?: string;
  giftWrap?: boolean;
  giftMessage?: string;
  tracking: string;
  /** Demo clock: time added by "advance" so you can watch an order travel. */
  clockOffsetMs: number;
  cancelledAt?: string;
  returns: ReturnRequest[];
}
