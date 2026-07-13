import { resetCart, setCartFromServer } from "@/features/Cart";
import { useCart } from "@/hooks/Queries";
import { useAppDispatch, useAppSelector } from "@/hooks/reduxHooks";
import { useEffect } from "react";

/**
 * useCartSync
 * -----------
 * The single, app-wide bridge between the React Query cart cache (server
 * source of truth) and the Redux `productsQuantities` mirror.
 *
 * Mounted once near the root so the Redux mirror — and therefore every cart
 * counter (home / product / cart / tab badge) — stays in sync no matter which
 * screen is active. This replaces the previous per-screen `updateQuantity`
 * effects that drifted stale.
 *
 * - Authenticated: every change to the `["cartItems"]` query (refetch,
 *   optimistic mutation, invalidation) is reflected into Redux in one pass.
 * - Not authenticated: the mirror is cleared so no stale cart survives.
 */
export function useCartSync(): void {
  const dispatch = useAppDispatch();
  const isAuthed = useAppSelector((state) => state.auth.isAuthed);
  const { data } = useCart(isAuthed);

  useEffect(() => {
    if (!isAuthed) {
      dispatch(resetCart());
      return;
    }

    const carts = data?.carts;
    if (!Array.isArray(carts)) return;

    const items: { productId: number; quantity: number; cartId?: number }[] =
      [];
    let type: "direct" | "rfq" | "faq" | null = null;

    for (const cart of carts) {
      for (const item of cart?.items ?? []) {
        const productId = item?.product?.id;
        if (productId == null) continue;
        items.push({
          productId,
          quantity: item?.quantity ?? 0,
          cartId: cart?.id,
        });
        type = item?.type ?? type;
      }
    }

    dispatch(setCartFromServer({ items, type }));
  }, [data, isAuthed, dispatch]);
}
