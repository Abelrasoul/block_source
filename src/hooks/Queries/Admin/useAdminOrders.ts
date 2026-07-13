import { client } from "@/core/ClientConnection";
import { useQuery } from "@tanstack/react-query";

export const useAdminOrders = () =>
  useQuery({
    queryKey: ["admin-orders"],
    staleTime: 30_000,
    queryFn: async () => {
      const { data } = await client().get("admin/orders");
      const raw = data?.data ?? data;
      return Array.isArray(raw) ? raw : (raw?.data ?? []);
    },
  });

export const useAdminOrderDetails = (orderId: number) =>
  useQuery({
    queryKey: ["admin-order-details", orderId],
    staleTime: 30_000,
    enabled: !!orderId,
    queryFn: async () => {
      const { data } = await client().get(`admin/orders/${orderId}`);
      return data?.data ?? null;
    },
  });
