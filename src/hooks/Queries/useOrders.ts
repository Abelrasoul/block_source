import {
  getOrderDetails,
  getOrders,
  getOrderStatuses,
  postAcceptOffer,
  postCancelOffer,
  postOrder,
  postRateOrder,
  postResendDeliveryOtp,
  postSendOffer,
  postUpdateOrderStatus,
  postUploadReceipt
} from "@/features/Orders/requests";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const useOrders = (status: string | null, isProvider: boolean = false) => {
  return useQuery({
    queryKey: ["orders", status],
    queryFn: async () => {
      const res = await getOrders(status, isProvider ? "provider/" : "");
      return res?.data?.data ?? res?.data ?? res;
    },
    enabled: !!status,
  });
};

const useOrderDetails = (id: number, isProvider: boolean = false) => {
  return useQuery({
    queryKey: ["orderDetails", id],
    queryFn: async () => {
      const res = await getOrderDetails(id, isProvider ? "provider/" : "");
      return res?.data?.data ?? res?.data ?? res;
    },
  });
};

const useOrderStatuses = () => {
  return useQuery({
    queryKey: ["orderStatuses"],
    queryFn: async () => {
      const res = await getOrderStatuses();
      return res?.data?.data ?? res?.data ?? res;
    },
  });
};

const usePostOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await postOrder(payload);
      return data;
    },
    onSuccess: (_, variables) => {
      const cartId = variables?.cart_id;
      queryClient.invalidateQueries({ queryKey: ["cartItems"] });

      if (cartId) {
        console.log("this cart is deleted ...", cartId);

        queryClient.removeQueries({
          queryKey: ["cart", cartId],
          exact: true,
        });
      }
    },
  });
};

const usePostAcceptOffer = (orderId: number, offerId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await postAcceptOffer(orderId, offerId, payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["orderDetails", orderId],
      });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.refetchQueries({ queryKey: ["orders"], type: "active" });
    },
  });
};

const usePostCancelOffer = (isProvider = false) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: {
      orderId?: number;
      offerId?: number;
      status?: string;
      reason?: string;
    }) => {
      const { data } = await postCancelOffer(payload, isProvider);
      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["orderDetails", data?.data?.id ?? data?.data?.order_id],
      });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      queryClient.refetchQueries({ queryKey: ["orders"], type: "active" });
    },
  });
};

const usePostRateOrder = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await postRateOrder(payload);
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["orderDetails", variables?.order_id],
      });
    },
  });
};

const usePostSendOffer = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { orderId: number; data: any }) => {
      const { data } = await postSendOffer(payload?.orderId, payload?.data);
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["orderDetails", variables?.orderId],
      });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
};

const useUpdateOrderStatus = (isProvider: boolean = false) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { orderId: number; data: any }) => {
      const { data } = await postUpdateOrderStatus(
        payload?.orderId,
        payload?.data,
        isProvider ? "provider/" : "",
      );
      return data;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({
        queryKey: ["orderDetails", Number(variables?.orderId)],
      });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
    },
  });
};

const useResendDeliveryOtp = (isProvider: boolean = false) => {
  return useMutation({
    mutationFn: async (orderId: number) => {
      const { data } = await postResendDeliveryOtp(
        orderId,
        isProvider ? "provider/" : "",
      );
      return data;
    },
  });
};

const usePostUploadReceipt = (orderId: number) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await postUploadReceipt(orderId, payload?.data);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["orderDetails", Number(orderId)],
      });
    },
  });
};

export {
  useOrderDetails,
  useOrders,
  useOrderStatuses,
  usePostAcceptOffer,
  usePostCancelOffer,
  usePostOrder,
  usePostRateOrder,
  usePostSendOffer,
  usePostUploadReceipt,
  useResendDeliveryOtp,
  useUpdateOrderStatus
};

