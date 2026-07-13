import {
  cartDetails,
  cartItems,
  deleteCart,
  deleteCartItem,
  postCart,
  putCartItem
} from '@/features/Cart/requests';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';

const CART_KEY = ['cartItems'] as const;

const useCart = (isAuthed: boolean = true) => {
  return useQuery({
    queryKey: ["cartItems"],
    queryFn: async () => {
      const res = await cartItems();
      return res?.data?.data ?? res?.data ?? res;
    },
    enabled: isAuthed,
  });
};

const useCartDetails = (id: number, enabled: boolean) => {
  return useQuery({
    queryKey: ["cart", id],
    queryFn: async () => {
      const res = await cartDetails(id);
      return res?.data?.data ?? res?.data ?? res;
    },
    enabled: !!id && enabled,
  });
};

const usePostCart = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await postCart(payload);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CART_KEY });
    },
  });
};

const usePutCart = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ request, id }: any) => {
      const { data } = await putCartItem(request, id);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: CART_KEY });
    },
  });
};

/**
 * Delete a single cart item.
 *
 * Optimistically removes the item (and any cart left empty) from the
 * `["cartItems"]` cache so the UI — and, via `useCartSync`, the Redux
 * mirror — update instantly. Rolls back on failure, reconciles on settle.
 */
const useDeleteCartItem = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (variables: any) => {
      const id = typeof variables === 'number' ? variables : variables?.id;
      const { data } = await deleteCartItem(id);
      return data;
    },
    onMutate: async (variables: any) => {
      const id = typeof variables === 'number' ? variables : variables?.id;
      await queryClient.cancelQueries({ queryKey: CART_KEY });
      const previous = queryClient.getQueryData(CART_KEY);

      queryClient.setQueryData(CART_KEY, (old: any) => {
        if (!old?.carts) return old;
        const carts = old.carts
          .map((cart: any) => ({
            ...cart,
            items: (cart?.items ?? []).filter((item: any) => item?.id !== id),
          }))
          .filter((cart: any) => (cart?.items ?? []).length > 0);
        return { ...old, carts };
      });

      return { previous };
    },
    onError: (_err, _variables, context: any) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(CART_KEY, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: CART_KEY });
    },
  });
};

/**
 * Delete a whole cart (by provider id).
 *
 * Optimistically removes the cart from the `["cartItems"]` cache for an
 * instant wipe; rolls back on failure, reconciles on settle.
 */
const useDeleteCart = () => {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (providerId: number) => {
      const { data } = await deleteCart(providerId)
      return data;
    },
    onMutate: async (providerId: number) => {
      await queryClient.cancelQueries({ queryKey: CART_KEY });
      const previous = queryClient.getQueryData(CART_KEY);

      queryClient.setQueryData(CART_KEY, (old: any) => {
        if (!old?.carts) return old;
        return {
          ...old,
          carts: old.carts.filter(
            (cart: any) => cart?.provider?.id !== providerId,
          ),
        };
      });

      return { previous };
    },
    onError: (_err, _providerId, context: any) => {
      if (context?.previous !== undefined) {
        queryClient.setQueryData(CART_KEY, context.previous);
      }
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: CART_KEY });
    },
  });
};


export {
  useCart,
  useCartDetails,
  useDeleteCart,
  useDeleteCartItem,
  usePostCart,
  usePutCart
};
