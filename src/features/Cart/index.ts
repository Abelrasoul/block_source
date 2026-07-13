import { createSlice, PayloadAction } from "@reduxjs/toolkit";

type CartType = "direct" | "rfq" | "faq" | null;

interface ProductQuantitiesType {
  productId: number;
  cartId?: number;
  quantity: number;
}

interface ProductsCartQuantitiesType {
  cartQuantity: ProductQuantitiesType[];
  type: CartType;
}

const initialState: ProductsCartQuantitiesType = {
  cartQuantity: [],
  type: null,
};

/**
 * Coerce any value (incl. null / undefined / NaN / strings) into a safe,
 * non-negative integer quantity. Prevents `NaN`/`undefined` from leaking
 * into totals and validation.
 */
const safeQuantity = (value: unknown): number => {
  const n = Number(value);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
};

const productsQuantitiesSlice = createSlice({
  name: "productsQuantities",
  initialState,
  reducers: {
    /**
     * Single, authoritative sync entry point. The React Query cart cache is
     * the source of truth; this fully REPLACES the local mirror so it can
     * never drift stale. Driven by `useCartSync`.
     */
    setCartFromServer: (
      state,
      action: PayloadAction<{
        items: ProductQuantitiesType[];
        type: CartType;
      }>,
    ) => {
      state.cartQuantity = (action.payload.items ?? [])
        .filter((item) => item && item.productId != null)
        .map((item) => ({
          productId: item.productId,
          cartId: item.cartId,
          quantity: safeQuantity(item.quantity),
        }));
      state.type = action.payload.type ?? null;
    },

    updateQuantity: (
      state,
      action: PayloadAction<ProductQuantitiesType & { type: CartType }>,
    ) => {
      const { productId, cartId, type } = action.payload;
      const quantity = safeQuantity(action.payload.quantity);

      if (productId == null) return;

      if (type !== state.type) {
        state.type = type;
        state.cartQuantity = [];
      }

      const products = state.cartQuantity;
      const index = products.findIndex(
        (item: ProductQuantitiesType) => item.productId === productId,
      );

      if (index !== -1) {
        const existing = products[index];

        if (quantity === 0) {
          products.splice(index, 1);
          return;
        }

        if (quantity !== existing.quantity) {
          products[index] = {
            ...existing,
            quantity,
            cartId: cartId ?? existing.cartId,
          };
        }
        return;
      }

      if (quantity > 0) {
        products.push({ productId, quantity, cartId });
      }
    },

    deleteCartQuantities: (state, action: PayloadAction<number>) => {
      const cartId = action.payload;
      state.cartQuantity = state.cartQuantity.filter(
        (item: ProductQuantitiesType) => item.cartId !== cartId,
      );
      state.type = state.cartQuantity.length > 0 ? state.type : null;
    },

    /** Wipe the cart mirror — used on logout / expired session. */
    resetCart: () => initialState,
  },
});

export const {
  setCartFromServer,
  updateQuantity,
  deleteCartQuantities,
  resetCart,
} = productsQuantitiesSlice.actions;
export default productsQuantitiesSlice.reducer;

export const selectProductQuantity = (state: any, productId: number): number =>
  state.productsQuantities?.cartQuantity?.find(
    (p: ProductQuantitiesType) => p.productId === productId,
  )?.quantity ?? 0;

export const selectIsCartExisting = (state: any, cartId: number): boolean =>
  state.productsQuantities?.cartQuantity?.some(
    (item: ProductQuantitiesType) => item.cartId === cartId,
  ) ?? false;

export const selectTotalCartItems = (state: any): number =>
  state.productsQuantities?.cartQuantity?.length ?? 0;

export const selectCartType = (state: any): CartType =>
  state.productsQuantities?.type ?? null;
