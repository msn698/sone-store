import { STAGES, stageIndex } from "@/lib/orders/timeline";
import type { Order } from "@/lib/orders/types";
import { cn } from "@/lib/utils";

export function OrderStatus({ order, now }: { order: Order; now: number }) {
  if (order.cancelledAt) return <span className="inline-flex items-center gap-1.5 rounded-full bg-fault-wash px-2.5 py-1 text-[0.75rem] text-fault">Cancelled</span>;
  const i = stageIndex(order, now);
  const delivered = i === STAGES.length - 1;
  return (
    <span className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[0.75rem]", delivered ? "bg-well text-ok" : "bg-well text-ink")}>
      <span className={cn("size-1.5 rounded-full", delivered ? "bg-ok" : "bg-trace")} aria-hidden="true" />
      {order.returns.length ? "Return started" : STAGES[i].label}
    </span>
  );
}
