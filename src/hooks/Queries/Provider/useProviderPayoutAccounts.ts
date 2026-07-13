import { client } from "@/core/ClientConnection";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

/**
 * Provider payout (bank) accounts.
 *
 *   GET    provider/wallet/payout-accounts
 *   POST   provider/wallet/payout-accounts
 *   PUT    provider/wallet/payout-accounts/{id}
 *   DELETE provider/wallet/payout-accounts/{id}
 *   PATCH  provider/wallet/payout-accounts/{id}/default
 *
 * Every mutation invalidates ["provider-payout-accounts"] so the list re-syncs.
 */

const KEY = ["provider-payout-accounts"];
const BASE = "provider/wallet/payout-accounts";

export const useProviderPayoutAccounts = () =>
  useQuery({
    queryKey: KEY,
    queryFn: async () => {
      const { data } = await client().get(BASE);
      const raw = data?.data ?? data;
      if (Array.isArray(raw)) return raw;
      if (Array.isArray(raw?.data)) return raw.data;
      if (Array.isArray(raw?.accounts)) return raw.accounts;
      if (Array.isArray(raw?.payout_accounts)) return raw.payout_accounts;
      return [];
    },
    retry: 1,
    staleTime: 30_000,
  });

export const useAddPayoutAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: Record<string, any>) => {
      const { data } = await client().post(BASE, body);
      return data?.data ?? data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
};

export const useUpdatePayoutAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      body,
    }: {
      id: number;
      body: Record<string, any>;
    }) => {
      const { data } = await client().put(`${BASE}/${id}`, body);
      return data?.data ?? data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
};

export const useDeletePayoutAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await client().delete(`${BASE}/${id}`);
      return data?.data ?? data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
};

export const useSetDefaultPayoutAccount = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await client().patch(`${BASE}/${id}/default`, {});
      return data?.data ?? data;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: KEY }),
  });
};
