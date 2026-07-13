import { client } from "@/core/ClientConnection";
import { useQuery } from "@tanstack/react-query";

/**
 * Provider settlements.
 *
 *   GET provider/settlements
 *
 * API returns: { pending: { items: [...], stats: {...} }, accepted: { items: [...], stats: {...} } }
 * We extract the slice for the requested status and normalise it to
 * { settlements: [...], summary: { count, commission, tax, net } }
 * so the screen's SummaryCard and list both work correctly.
 */
export const useProviderSettlements = (status: string) =>
  useQuery({
    queryKey: ["provider-settlements", status],
    queryFn: async () => {
      try {
        const { data } = await client().get("provider/settlements");
        const raw = data?.data ?? data ?? {};
        const slice = raw[status] ?? {};
        const items: any[] = slice.items ?? slice.data ?? (Array.isArray(slice) ? slice : []);
        const stats = slice.stats ?? slice.summary ?? {};
        return {
          settlements: items,
          summary: {
            count:      stats.orders_count  ?? stats.count      ?? items.length,
            commission: stats.commission_sum ?? stats.commission ?? 0,
            tax:        stats.tax_sum        ?? stats.tax        ?? 0,
            net:        stats.net_sum        ?? stats.net        ?? 0,
          },
        };
      } catch {
        return { settlements: [], summary: { count: 0, commission: 0, tax: 0, net: 0 } };
      }
    },
    retry: 1,
    staleTime: 20_000,
  });
