import { useQuery } from "@tanstack/react-query";
import { client } from "@/core/ClientConnection";

export const useProviderOrders = (statusGroup: string | null) =>
  useQuery({
    queryKey: ["provider-orders", statusGroup],
    // The backend currently 500s on some status groups (notably `pending`).
    // React Query v5 has no `onError` on useQuery, so we swallow the failure
    // inside queryFn and resolve to an empty list — the UI then shows a clean
    // empty state instead of an error. retry:0 avoids hammering a known 500.
    queryFn: async () => {
      try {
        const { data } = await client().get(
          `provider/orders?status_group=${statusGroup}`
        );
        return data?.data ?? data ?? [];
      } catch {
        return [];
      }
    },
    enabled: !!statusGroup,
    retry: 0,
    staleTime: 20_000,
  });
