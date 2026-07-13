import {
  deleteAddress,
  getAddresses,
  postAddress,
  putAddress,
  showAddress
} from '@/features/Addresses/requests';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const useAddresses = () => {
  return useQuery({
    queryKey: ["addresses"],
    queryFn: async () => {
      const res = await getAddresses();      
      return res?.data?.data ?? res?.data ?? res;
    }
  });
};

const useAddressDetails = (id: number | null) => {
  return useQuery({
    queryKey: ["addressDetails", id],
    queryFn: async () => {
      const res = await showAddress(id);
      return res?.data?.data ?? res?.data ?? res;
    },
    enabled: !!id,
  });
};

const usePostAddress = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await postAddress(payload)
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
    },
  });
};

const usePutAddress = () => {
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await postAddress(payload)
      return data;
    },
  });
};

const useUpdateAddress = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: any) => {
      const res = await putAddress(payload?.id, payload?.request);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
    },
  });
};

const useDeleteAddress = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const res = await deleteAddress(id);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['addresses'] });
    },
  });
};

export {
  useAddressDetails,
  useAddresses,
  useDeleteAddress,
  usePostAddress,
  usePutAddress,
  useUpdateAddress
};

