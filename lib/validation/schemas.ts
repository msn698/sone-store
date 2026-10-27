import { z } from "zod";
import { checkExpiry, cvcLength, digitsOnly, validCardNumber } from "@/lib/payments/card";
import { countryByCode } from "@/lib/shipping";

// Messages say what's wrong and how to fix it, in the interface's voice.
const email = z.email("Enter an email address like name@example.com.");
// Unicode letters so names like Zoë, José or عائشة pass.
const personName = z
  .string()
  .trim()
  .min(2, "Enter your full name.")
  .max(80, "Use 80 characters or fewer.")
  .regex(/^[\p{L}\p{M}' .-]+$/u, "Use letters, spaces, hyphens or apostrophes.");
const phone = z
  .string()
  .trim()
  .regex(/^\+?[\d\s()-]{7,20}$/, "Enter a phone number the courier can call, with the country code.");

export const contactInfoSchema = z.object({
  email,
  marketing: z.boolean().optional(),
});

export const addressSchema = z
  .object({
    name: personName,
    line1: z.string().trim().min(3, "Enter the street and number."),
    line2: z.string().trim().max(80).optional(),
    city: z.string().trim().min(2, "Enter a town or city."),
    region: z.string().trim().optional(),
    postcode: z.string().trim().optional(),
    country: z.string().min(2, "Choose a country."),
    phone,
  })
  .superRefine((a, ctx) => {
    const country = countryByCode(a.country);
    if (!country) {
      ctx.addIssue({ code: "custom", path: ["country"], message: "We don't ship there yet." });
      return;
    }
    if (country.region && !a.region) {
      ctx.addIssue({ code: "custom", path: ["region"], message: `Choose a ${country.region.label.toLowerCase()}.` });
    }
    if (country.postcode) {
      if (!a.postcode) {
        ctx.addIssue({ code: "custom", path: ["postcode"], message: `Enter a ${country.postcode.label.toLowerCase()}.` });
      } else if (!country.postcode.pattern.test(a.postcode)) {
        ctx.addIssue({
          code: "custom",
          path: ["postcode"],
          message: `That doesn't look like a ${country.name} ${country.postcode.label.toLowerCase()}. Example: ${country.postcode.example}.`,
        });
      }
    }
  });
export type AddressInput = z.infer<typeof addressSchema>;

export const cardSchema = z
  .object({
    number: z.string().refine(validCardNumber, "Check the card number. One digit may be off."),
    expiry: z.string(),
    cvc: z.string(),
    name: z
      .string()
      .trim()
      .min(2, "Enter the name as it's printed on the card.")
      .regex(/^[\p{L}\p{M}' .-]+$/u, "Enter the name as it's printed on the card."),
  })
  .superRefine((c, ctx) => {
    const exp = checkExpiry(c.expiry);
    if (exp === "invalid") ctx.addIssue({ code: "custom", path: ["expiry"], message: "Enter the expiry as MM / YY." });
    if (exp === "past") ctx.addIssue({ code: "custom", path: ["expiry"], message: "This expiry date has passed." });
    const len = cvcLength(c.number);
    if (digitsOnly(c.cvc).length !== len) {
      ctx.addIssue({
        code: "custom",
        path: ["cvc"],
        message: len === 4 ? "Enter the 4-digit code on the front of the card." : "Enter the 3-digit code on the back of the card.",
      });
    }
  });
export type CardFormInput = z.infer<typeof cardSchema>;

export const CONTACT_TOPICS = [
  { id: "order", label: "Help with an order" },
  { id: "product", label: "A question about a product" },
  { id: "warranty", label: "Warranty claim or repair" },
  { id: "wholesale", label: "Wholesale and retail partners" },
  { id: "press", label: "Press and reviews" },
] as const;

export const SERIAL_PATTERN = /^(H40|H40O|H28|E12|S80|S120)-\d{4}-[A-Z0-9]{4}$/;

export const contactSchema = z
  .object({
    topic: z.enum(["order", "product", "warranty", "wholesale", "press"], "Choose what your message is about."),
    name: personName,
    email,
    message: z
      .string()
      .trim()
      .min(20, "Tell us a little more: at least 20 characters.")
      .max(2000, "Keep it under 2,000 characters, or attach a file."),
    orderId: z.string().optional(),
    serial: z.string().optional(),
    company: z.string().optional(),
    volume: z.string().optional(),
    outlet: z.string().optional(),
    consent: z.literal(true, "Tick the box so we can use your details to reply."),
    // Honeypot: real people never see or fill this.
    website: z.string().max(0).optional(),
  })
  .superRefine((m, ctx) => {
    if (m.topic === "order" && !m.orderId) {
      ctx.addIssue({ code: "custom", path: ["orderId"], message: "Choose the order, or type its number (it starts with SN-)." });
    }
    if (m.topic === "order" && m.orderId && !/^SN-[A-Z0-9]{6}$/i.test(m.orderId.trim())) {
      ctx.addIssue({ code: "custom", path: ["orderId"], message: "Order numbers look like SN-7K2Q9M." });
    }
    if (m.topic === "warranty" && !SERIAL_PATTERN.test((m.serial ?? "").trim().toUpperCase())) {
      ctx.addIssue({ code: "custom", path: ["serial"], message: "Serial numbers look like H40-2611-7KQ2." });
    }
    if (m.topic === "wholesale" && !m.company?.trim()) {
      ctx.addIssue({ code: "custom", path: ["company"], message: "Enter the shop or company name." });
    }
    if (m.topic === "press" && !m.outlet?.trim()) {
      ctx.addIssue({ code: "custom", path: ["outlet"], message: "Enter the publication or channel." });
    }
  });
export type ContactFormInput = z.infer<typeof contactSchema>;

export const reviewSchema = z.object({
  rating: z.number().int().min(1, "Choose a star rating.").max(5),
  title: z.string().trim().min(3, "Give your review a short title.").max(80, "Keep the title under 80 characters."),
  body: z
    .string()
    .trim()
    .min(30, "Write at least 30 characters so other people can use it.")
    .max(1200, "Keep it under 1,200 characters."),
  author: personName,
  location: z.string().trim().max(40).optional(),
});
export type ReviewInput = z.infer<typeof reviewSchema>;

const password = z
  .string()
  .min(8, "Use at least 8 characters.")
  .regex(/[A-Za-z]/, "Include at least one letter.")
  .regex(/\d/, "Include at least one number.");

export const signUpSchema = z.object({ name: personName, email, password });
export const signInSchema = z.object({ email, password: z.string().min(1, "Enter your password.") });
export const forgotSchema = z.object({ email });
export const resetSchema = z
  .object({ password, confirm: z.string() })
  .refine((v) => v.password === v.confirm, { path: ["confirm"], message: "The two passwords don't match." });

export const newsletterSchema = z.object({ email });
export const notifySchema = z.object({ email });

export const trackSchema = z.object({
  orderId: z
    .string()
    .trim()
    .regex(/^SN-?[A-Z0-9]{6}$/i, "Order numbers look like SN-7K2Q9M. It's in your confirmation email."),
  email,
});

export const giftCardSchema = z.object({
  amountUsd: z
    .number("Choose or enter an amount.")
    .int("Use whole dollars.")
    .min(50, "Gift cards start at $50.")
    .max(1000, "Gift cards go up to $1,000."),
  design: z.string(),
  recipientName: personName,
  recipientEmail: email,
  sendOn: z.string().refine((d) => {
    const day = new Date(`${d}T00:00:00`);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const max = new Date(today);
    max.setFullYear(max.getFullYear() + 1);
    return !Number.isNaN(day.getTime()) && day >= today && day <= max;
  }, "Pick a date between today and a year from now."),
  message: z.string().trim().max(200, "Keep the message under 200 characters.").optional(),
});
export type GiftCardInput = z.infer<typeof giftCardSchema>;

export const warrantySchema = z.object({
  product: z.string().min(1, "Choose the product."),
  serial: z
    .string()
    .trim()
    .toUpperCase()
    .regex(SERIAL_PATTERN, "Serial numbers look like H40-2611-7KQ2."),
  purchased: z.string().refine((d) => {
    const day = new Date(d);
    return !Number.isNaN(day.getTime()) && day <= new Date();
  }, "Enter the date you bought it."),
  email,
});
