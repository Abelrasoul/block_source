import { client } from "@/core/ClientConnection";
import { useQuery } from "@tanstack/react-query";

/**
 * Customer-only orders hook.
 *
 * Mirrors the 3-arg behaviour of the other developer's shared `useOrders`
 * WITHOUT touching:
 *   - our shared `useOrders` (its provider path uses the ["orders"] queryKey
 *     that our provider screens/mutations invalidate — changing it would
 *     break provider order refresh), or
 *   - the forbidden `src/features/APIs.ts` (its GET_ORDERS constant bakes in
 *     "?status_group="). The endpoint + params are therefore built inline.
 *
 * His customer Orders screen requests GET "orders" and toggles between an
 * exact `?status=` match and a broader `?status_group=` match per tab (e.g.
 * the "cancelled" tab requests status_group=completed, then the screen
 * narrows client-side). `useStatusGroup` selects which param is sent — this
 * is what "handle both formats" means; a pure 2-arg signature can't express
 * the cancelled tab, so it is exposed as an optional 3rd argument.
 *
 * queryKey is ["customerOrders", …] so it is fully isolated from the shared
 * ["orders"] / ["providerOrders"] caches.
 */
export const useCustomerOrders = (
  statusGroup: string | null,
  isProvider: boolean = false,
  useStatusGroup: boolean = false,
) =>
  useQuery({
    queryKey: ["customerOrders", statusGroup],
    enabled: true,
    staleTime: 2 * 60 * 1000,
    queryFn: async () => {
      const res = await client().get(`${isProvider ? "provider/" : ""}orders`, {
        params: useStatusGroup
          ? { status_group: statusGroup ?? undefined }
          : { status: statusGroup ?? undefined },
      });
      const raw = res?.data?.data ?? res?.data ?? res;
      return Array.isArray(raw) ? raw : (raw?.data ?? raw);
    },
  });
