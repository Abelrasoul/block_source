import { client } from "@/core/ClientConnection";
import { useQuery } from "@tanstack/react-query";

/**
 * Provider-only fallback for the "pending offer" orders tab.
 *
 * Backend bug (verified with an authed probe):
 *   GET provider/orders?status_group=pending  → 500 "Attempt to read property
 *   'id' on null" (a corrupt order relation crashes that group's serializer).
 *   Every other status group returns 200, and the UNFILTERED
 *   GET provider/orders also returns 200 — including the pending orders.
 *
 * So when the shared pending-group query fails, the Provider Orders screen
 * falls back to the unfiltered list and filters pending orders client-side.
 * Statuses are matched by prefix ("pending", "pending_provider_wait_price",
 * …) to mirror how the backend groups them.
 *
 * Provider-safe by design: this is a NEW file on the provider-only path. The
 * shared useOrders hook, Orders requests and APIs used by the customer app
 * are untouched, and this query only runs when `enabled` is true (pending
 * tab + shared query already failed).
 *
 * Known limit: the unfiltered endpoint is paginated (10/page) and pages ≥ 2
 * also 500 server-side, so the fallback can only surface pending orders from
 * the newest page. That is strictly better than the empty tab, and resolves
 * itself once the backend fixes the corrupt order.
 */
export const usePendingOrdersFallback = (enabled: boolean) =>
  useQuery({
    queryKey: ["provider-orders-pending-fallback"],
    enabled,
    retry: 0,
    staleTime: 20_000,
    queryFn: async () => {
      try {
        const { data } = await client().get("provider/orders");
        const list = data?.data ?? data ?? [];
        return (Array.isArray(list) ? list : []).filter((o: any) =>
          String(o?.status ?? "")
            .toLowerCase()
            .startsWith("pending"),
        );
      } catch {
        // Fallback failed too → resolve empty so the tab shows the clean
        // empty state instead of an error.
        return [];
      }
    },
  });
