import { client } from "@/core/ClientConnection";
import { useQuery } from "@tanstack/react-query";

// Uses the same queryKey as useProviderMe so the tab bar shares the cached response.
export const useProviderWaitPriceCount = () =>
  useQuery({
    queryKey: ["provider-me"],
    queryFn: async () => {
      const { data } = await client().get("provider/auth/me");
      return data.data;
    },
    retry: 1,
    staleTime: 30_000,
    select: (data: any) => data?.orders?.pending ?? 0,
  });
