import { deleteBankAccount, getBankAccount, getBankAccounts, postBankAccount, putBankAccount } from "@/features/BankAccounts/requests";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const useBankAccounts = () => {
  return useQuery({
    queryKey: ["bankAccounts"],
    queryFn: async () => {
      const res = await getBankAccounts();
      return res?.data?.data ?? res?.data ?? res;
    },
  });
};

const usePostBankAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const res = await postBankAccount(data);
      return res?.data?.data ?? res?.data ?? res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bankAccounts'] });
    },
  });
};

const usePutBankAccount = (id: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const res = await putBankAccount(id, data);
      return res?.data?.data ?? res?.data ?? res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bankAccounts'] });
    },
  });
};

const useDeleteBankAccount = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const res = await deleteBankAccount(id);
      return res?.data?.data ?? res?.data ?? res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['bankAccounts'] });
    },
  });
};

const useGetBankAccount = (id: number) => {
  return useQuery({
    queryKey: ["bankAccount", id],
    queryFn: async () => {
      const res = await getBankAccount(id);
      return res?.data?.data ?? res?.data ?? res;
    },
  });
};

export { useBankAccounts, useDeleteBankAccount, useGetBankAccount, usePostBankAccount, usePutBankAccount };

