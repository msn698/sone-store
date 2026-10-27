import { countryByCode } from "@/lib/shipping";
import type { Order } from "./types";

export type Stage = "placed" | "packed" | "shipped" | "out-for-delivery" | "delivered";

export const STAGES: { id: Stage; label: string; detail: string }[] = [
  { id: "placed", label: "Order placed", detail: "We have your order and payment." },
  { id: "packed", label: "Packed", detail: "Checked, boxed and labelled at our Rotterdam warehouse." },
  { id: "shipped", label: "Shipped", detail: "With the carrier and on its way." },
  { id: "out-for-delivery", label: "Out for delivery", detail: "On the van today." },
  { id: "delivered", label: "Delivered", detail: "Handed over or left in a safe place." },
];

/**
 * Demo clock: each stage takes two real minutes, so a whole order travels in
 * eight. "Advance" in the demo panel or on the tracking page skips one stage.
 */
export const STAGE_MS = 2 * 60 * 1000;

export function elapsed(order: Order, now = Date.now()) {
  return now - new Date(order.createdAt).getTime() + order.clockOffsetMs;
}

export function stageIndex(order: Order, now = Date.now()): number {
  if (order.lines.every((l) => l.gift)) return elapsed(order, now) >= STAGE_MS ? 4 : 0;
  return Math.min(STAGES.length - 1, Math.floor(Math.max(0, elapsed(order, now)) / STAGE_MS));
}

export function currentStage(order: Order, now = Date.now()): Stage {
  return STAGES[stageIndex(order, now)].id;
}

export function canCancel(order: Order, now = Date.now()) {
  return !order.cancelledAt && stageIndex(order, now) === 0;
}

export function canReturn(order: Order, now = Date.now()) {
  return !order.cancelledAt && currentStage(order, now) === "delivered" && order.lines.some((l) => !l.gift);
}

/** Milliseconds of offset to add to reach the next stage. */
export function advanceBy(order: Order, now = Date.now()): number {
  const e = elapsed(order, now);
  const next = (Math.floor(Math.max(0, e) / STAGE_MS) + 1) * STAGE_MS;
  return next - e;
}

export interface TimelineEvent {
  stage: Stage;
  label: string;
  detail: string;
  at: Date;
  done: boolean;
  current: boolean;
  place?: string;
}

export function timeline(order: Order, now = Date.now()): TimelineEvent[] {
  const idx = stageIndex(order, now);
  const start = new Date(order.createdAt).getTime() - order.clockOffsetMs;
  const country = order.address ? countryByCode(order.address.country) : undefined;
  const places: Partial<Record<Stage, string>> = {
    packed: "Rotterdam warehouse",
    shipped: country?.hub,
    "out-for-delivery": order.address?.city,
    delivered: order.address?.city,
  };
  return STAGES.map((s, i) => ({
    stage: s.id,
    label: s.label,
    detail: s.detail,
    at: new Date(start + i * STAGE_MS),
    done: i <= idx,
    current: i === idx,
    place: places[s.id],
  }));
}
