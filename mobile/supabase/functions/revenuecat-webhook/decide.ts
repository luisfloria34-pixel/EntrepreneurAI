// What a store event does to a subscription. Pure, tested in test/logic.test.mjs.
type Row = { plan: string; expires_at: string; updated_at: string };
type Event = { type?: string; cancel_reason?: string; entitlement_ids?: string[] | null; expiration_at_ms?: number | null; event_timestamp_ms?: number };

export function decide(e: Event, old: Row | null): Row | null {
  if (e.type === "TEST" || e.type === "PRODUCT_CHANGE") return null; // a change of plan is followed by its own purchase or renewal
  const ids = e.entitlement_ids ?? [];
  const plan = ids.includes("pro") ? "pro" : ids.includes("plus") ? "plus" : null;
  if (!plan || !e.expiration_at_ms) return null;
  const at = e.event_timestamp_ms ?? Date.now();
  if (old && Date.parse(old.updated_at) > at) return null; // events can arrive late and out of order
  // Apple and Google refund without asking: the paid time ends at that moment. A normal cancellation keeps it until the end.
  const refund = e.type === "CANCELLATION" && e.cancel_reason === "CUSTOMER_SUPPORT";
  const ends = refund ? Math.min(at, e.expiration_at_ms) : e.expiration_at_ms;
  // the end of an old plan must not take away a different one that is running
  if (old && old.plan !== plan && ends <= at && Date.parse(old.expires_at) > at) return null;
  return { plan, expires_at: new Date(ends).toISOString(), updated_at: new Date(at).toISOString() };
}
