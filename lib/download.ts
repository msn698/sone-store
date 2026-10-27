/** Save generated text as a file (calendar entries, receipts). */
export function downloadText(filename: string, text: string, type = "text/plain") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const icsDate = (d: Date) => d.toISOString().slice(0, 10).replace(/-/g, "");

/** An all-day calendar entry spanning the delivery window. */
export function deliveryIcs(orderId: string, from: Date, to: Date, where?: string) {
  const end = new Date(to);
  end.setDate(end.getDate() + 1);
  return [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Sone//Order delivery//EN",
    "BEGIN:VEVENT",
    `UID:${orderId}@sone.example`,
    `DTSTAMP:${new Date().toISOString().replace(/[-:]/g, "").slice(0, 15)}Z`,
    `DTSTART;VALUE=DATE:${icsDate(from)}`,
    `DTEND;VALUE=DATE:${icsDate(end)}`,
    `SUMMARY:Sone delivery: order ${orderId}`,
    where ? `LOCATION:${where.replace(/,/g, "\\,")}` : "",
    `DESCRIPTION:Track it at https://sone.example/track/?order=${orderId}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ]
    .filter(Boolean)
    .join("\r\n");
}
