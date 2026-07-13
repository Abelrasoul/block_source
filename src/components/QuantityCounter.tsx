import { CartGIF, WarnningIcon } from "@/assets";
import { ConfirmationModal, Pressable } from "@/comman";
import {
  selectCartType,
  selectProductQuantity,
  updateQuantity,
} from "@/features/Cart";
import { showToast } from "@/features/toaster";
import { usePostCart } from "@/hooks/Queries";
import { useAppDispatch, useAppSelector } from "@/hooks/reduxHooks";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import { memo, useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, TextInput, TouchableOpacity, View } from "react-native";

interface QuantityCounterProps {
  className?: string;
  containerClassName?: string;
  cardClassName?: string;
  iconSize?: number;
  quantity?: number;
  productId: number;
  type: "direct" | "faq";
  onFinished?: () => void;
  showAddButton?: boolean;
}

const MIN_VALUE = 1;
const MAX_VALUE = 50000;
const STEP = 50;

const QuantityCounter = ({
  iconSize = 18,
  productId,
  type,
  onFinished,
}: QuantityCounterProps) => {
  const dispatch = useAppDispatch();
  const { t } = useTranslation();

  // Server cart quantity for this product (mirrored by useCartSync).
  const quantity = useAppSelector((state) =>
    selectProductQuantity(state, productId),
  );
  const cartType = useAppSelector((state) => selectCartType(state));

  // Local desired quantity; kept in sync with the cart whenever it changes.
  const [counter, setCounter] = useState<number>(quantity);

  // Each modal owns isolated state so they can never collide / co-trigger.
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showMismatchModal, setShowMismatchModal] = useState(false);

  const { mutate: postCart, isPending } = usePostCart();

  // Reflect external cart changes (add elsewhere, server reconcile, logout).
  useEffect(() => {
    setCounter(quantity);
  }, [quantity]);

  const clamp = useCallback(
    (n: number) => (Number.isFinite(n) ? Math.min(Math.max(n, 0), MAX_VALUE) : 0),
    [],
  );

  const onAddToCart = useCallback(
    (qty?: number) => {
      setShowMismatchModal(false);
      const finalQty = clamp(qty ?? counter);

      postCart(
        {
          quantity: finalQty,
          provider_product_id: productId,
          notes: "",
          type,
        },
        {
          onSuccess: (data) => {
            const cart = data?.data?.cart;

            // Optimistic mirror update; useCartSync reconciles with the server
            // cart right after the query invalidation refetch.
            dispatch(
              updateQuantity({
                quantity: finalQty,
                productId,
                cartId: cart?.id,
                type: type as any,
              }),
            );

            if (finalQty > 0) {
              setShowSuccessModal(true);
              onFinished?.();
            } else {
              dispatch(showToast(t("products.removedFromCart")));
            }
          },
        },
      );
    },
    [postCart, productId, counter, onFinished, dispatch, t, type, clamp],
  );

  const checkCartType = useCallback(() => {
    if (cartType !== null && cartType !== type) {
      setShowMismatchModal(true);
    } else {
      onAddToCart();
    }
  }, [cartType, type, onAddToCart]);

  const increment = useCallback(() => setCounter((c) => clamp(c + STEP)), [clamp]);
  const decrement = useCallback(() => setCounter((c) => clamp(c - STEP)), [clamp]);

  const onManualChange = useCallback(
    (val: string) => {
      const digits = val.replace(/\D+/g, "");
      setCounter(digits.length === 0 ? 0 : clamp(parseInt(digits, 10)));
    },
    [clamp],
  );

  const inCart = quantity > 0;
  const isNoUpdate = counter === quantity;
  const aboveMax = counter > MAX_VALUE;
  const belowMin = counter > 0 && counter < MIN_VALUE; // unreachable (MIN=1) but safe

  const buttonLabel = inCart ? t("cart.updateCart") : t("cart.addToCart");
  const buttonDisabled = isNoUpdate || aboveMax || belowMin;

  return (
    <>
      <View className="w-full px-2 pb-2 pt-1">
        {/* STEPPER PILL */}
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            height: 44,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: Colors.lightGray,
            backgroundColor: Colors.white,
            paddingHorizontal: 6,
          }}
        >
          <TouchableOpacity
            accessibilityLabel="decrease-quantity"
            onPress={decrement}
            disabled={counter <= 0}
            activeOpacity={0.7}
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: counter <= 0 ? Colors.surface : Colors.warmPastel,
              opacity: counter <= 0 ? 0.5 : 1,
            }}
          >
            <Ionicons name="remove" size={iconSize} color={Colors.secondary} />
          </TouchableOpacity>

          <TextInput
            value={counter > 0 ? String(counter) : ""}
            onChangeText={onManualChange}
            placeholder="0"
            placeholderTextColor={Colors.lightTextGray}
            keyboardType="number-pad"
            inputMode="numeric"
            returnKeyType="done"
            textAlign="center"
            style={{
              flex: 1,
              height: "100%",
              paddingVertical: 0,
              color: aboveMax ? Colors.error : Colors.darkGray,
              fontFamily: "Azer_Regular",
              fontSize: 15,
            }}
          />

          <TouchableOpacity
            accessibilityLabel="increase-quantity"
            onPress={increment}
            disabled={counter >= MAX_VALUE}
            activeOpacity={0.7}
            style={{
              width: 34,
              height: 34,
              borderRadius: 10,
              alignItems: "center",
              justifyContent: "center",
              backgroundColor: Colors.secondary,
              opacity: counter >= MAX_VALUE ? 0.5 : 1,
            }}
          >
            <Ionicons name="add" size={iconSize} color={Colors.white} />
          </TouchableOpacity>
        </View>

        {/* COMMIT BUTTON */}
        <Pressable
          disabled={buttonDisabled}
          loader={isPending}
          onPress={checkCartType}
          text={buttonLabel}
          backgroundColor={buttonDisabled ? Colors.disabledBtnBG : Colors.secondary}
          className="w-[55%] self-center h-[38px] justify-center items-center mt-2"
          rounded={10}
          textStyle={{
            color: Colors.white,
            fontFamily: "Azer_Regular",
            fontSize: 13,
          }}
        />
      </View>

      {/* Success modal — isolated state, only shown after a successful add. */}
      <ConfirmationModal
        title={t("cart.productAddedToCart")}
        description={t("cart.productAddedToCartDescription")}
        visible={showSuccessModal}
        icon={<Image source={CartGIF} className="w-[120] h-[128]" />}
        confirmText={t("cart.viewCart")}
        cancelText={t("cart.continueShopping")}
        onCancel={() => {
          setShowSuccessModal(false);
          router.navigate(SCREENS_PATHS.APP.HOME);
        }}
        onConfirm={() => {
          setShowSuccessModal(false);
          router.navigate(SCREENS_PATHS.APP.CART);
        }}
      />
      {/* Cart-type mismatch modal — isolated state, never co-renders. */}
      <ConfirmationModal
        icon={<WarnningIcon />}
        title={t("cart.cartTypeMismatch")}
        description={t("cart.cartTypeMismatchDescription")}
        visible={showMismatchModal}
        onConfirm={() => {
          setShowMismatchModal(false);
          onAddToCart();
        }}
        onCancel={() => setShowMismatchModal(false)}
        confirmText={t("general.confirm")}
        cancelText={t("general.cancel")}
      />
    </>
  );
};

export default memo(QuantityCounter);
