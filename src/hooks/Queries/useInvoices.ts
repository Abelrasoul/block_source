import { client } from "@/core/ClientConnection";
import { useQuery } from "@tanstack/react-query";

/**
 * Customer invoices — one per delivered order with a generated invoice PDF.
 * Isolated queryKey/endpoint, kept out of the shared `useOrders`/`useCustomerOrders`
 * caches since it's a distinct list, not another order-status tab.
 */
export const useInvoices = () =>
  useQuery({
    queryKey: ["invoices"],
    staleTime: 60_000,
    queryFn: async () => {
      const res = await client().get("orders/invoices");
      const raw = res?.data?.data ?? res?.data ?? res;
      return Array.isArray(raw) ? raw : (raw?.data ?? []);
    },
  });
