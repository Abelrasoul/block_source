import { client } from "@/core/ClientConnection";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

export type ProviderWalletData = {
  id: number;
  currency: string;
  balance: number;
  status: string;
  total_earnings: number;
  total_withdrawals: number;
  pending_earnings: number;
};

export type ProviderWalletTransaction = {
  id: number;
  type: string;
  status: string;
  amount: number;
  balance_after: number;
  currency: string;
  meta: Record<string, any> | null;
  created_at: string;
};

export type ProviderPayout = {
  id: number;
  payout_number: string;
  amount: number;
  currency: string;
  method: string;
  status: string;
  provider_notes: string | null;
  admin_notes: string | null;
  created_at: string;
  completed_at: string | null;
};

export const useProviderWallet = () =>
  useQuery({
    queryKey: ["provider-wallet"],
    queryFn: async () => {
      const { data } = await client().get("provider/wallet");
      return (data?.data?.wallet ?? data?.data ?? {}) as ProviderWalletData;
    },
    retry: 1,
    staleTime: 60_000,
  });

export const useProviderWalletTransactions = () =>
  useQuery({
    queryKey: ["provider-wallet-transactions"],
    queryFn: async () => {
      const { data } = await client().get("provider/wallet/transactions");
      return (data?.data?.transactions ?? []) as ProviderWalletTransaction[];
    },
    retry: 1,
    staleTime: 60_000,
  });

export const useProviderPayouts = () =>
  useQuery({
    queryKey: ["provider-wallet-payouts"],
    queryFn: async () => {
      const { data } = await client().get("provider/wallet/payouts");
      return (data?.data?.payouts ?? []) as ProviderPayout[];
    },
    retry: 1,
    staleTime: 30_000,
  });

export const useRequestProviderPayout = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: {
      amount: number;
      method: "bank_transfer" | "stc_pay";
      provider_notes?: string;
    }) => {
      const { data } = await client().post("provider/wallet/payout-request", body);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["provider-wallet"] });
      queryClient.invalidateQueries({ queryKey: ["provider-wallet-payouts"] });
      queryClient.invalidateQueries({ queryKey: ["provider-wallet-transactions"] });
    },
  });
};
