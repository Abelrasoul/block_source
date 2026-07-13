import {
  getWallet,
  getWalletTransactions,
  postTopupWallet,
  postWithdrawWallet,
} from "@/features/Wallet/requests";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const useWallet = () => {
  return useQuery({
    queryKey: ["wallet"],
    queryFn: async () => {
      const res = await getWallet();
      return res?.data?.data ?? res?.data ?? res;
    },
  });
};
const useWalletData = () => {
  const { data, ...rest } = useWallet();

  return {
    ...rest,
    wallet: data?.wallet ?? data, // handles both shapes safely
  };
};
const useWalletTransactions = () => {
  return useQuery({
    queryKey: ["walletTransactions"],
    queryFn: async () => {
      const res = await getWalletTransactions();
      return res?.data?.data ?? res?.data ?? res;
    },
  });
};

const usePostTopupWallet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: any) => {
      const res = await postTopupWallet(payload);
      return res?.data?.data ?? res?.data ?? res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      queryClient.invalidateQueries({ queryKey: ["walletTransactions"] });
    },
  });
};

const usePostWithdrawWallet = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: any) => {
      const res = await postWithdrawWallet(payload);
      return res?.data?.data ?? res?.data ?? res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["wallet"] });
      queryClient.invalidateQueries({ queryKey: ["walletTransactions"] });
    },
  });
};

export {
  usePostTopupWallet,
  usePostWithdrawWallet,
  useWallet,
  useWalletData,
  useWalletTransactions
};

