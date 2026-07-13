import { useQuery } from "@tanstack/react-query";
import { client } from "@/core/ClientConnection";

export const useProviderMe = () =>
  useQuery({
    queryKey: ["provider-me"],
    queryFn: async () => {
      const { data } = await client().get("provider/auth/me");
      return data.data;
    },
    retry: 1,
    staleTime: 30_000,
  });
