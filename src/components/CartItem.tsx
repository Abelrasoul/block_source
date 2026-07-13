import { DeleteGIF } from "@/assets";
import { Card, ConfirmationModal, Pressable, Text } from "@/comman";
import { showToast } from "@/features/toaster";
import { useDeleteCart } from "@/hooks/Queries";
import { useAppDispatch } from "@/hooks/reduxHooks";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, TouchableOpacity, View } from "react-native";
import CartProductItem from "./CartProductItem";

const CartItem = ({ cart, index }: any) => {
  const { t } = useTranslation();
  const { mutate: deleteCart, isPending } = useDeleteCart();
  const queryClient = useQueryClient();
  const [showModal, setShowModal] = useState(false);
  const router = useRouter();
  const dispatch = useAppDispatch();

  const MIN_ORDER_QTY = 500;

  const onDeleteCart = () => {
    // Optimistic cache removal happens inside `useDeleteCart`; the Redux
    // mirror follows via `useCartSync`.
    deleteCart(cart?.provider?.id, {
      onSuccess: () => setShowModal(false),
    });
  };

  const goToPreOrder = () => {
    if (!cart) return;

    // Sum all quantities safely — `cart.items` may be missing, and individual
    // quantities may be null/undefined/non-numeric. Always resolve a number.
    const totalQty = (cart.items ?? []).reduce(
      (sum: number, item: any) => sum + (Number(item?.quantity) || 0),
      0,
    );

    // ❗ Block navigation if total quantity is below the minimum.
    if (totalQty < MIN_ORDER_QTY) {
      dispatch(showToast("الحد الأدنى لإتمام الطلب هو 500 كمية"));
      return;
    }

    // Allow navigation
    queryClient.setQueryData(["cart", cart.id], cart);

    router.navigate({
      pathname: SCREENS_PATHS.APP.PREORDER,
      params: { id: cart.id },
    });
  };

  return (
    <Card
      key={index}
      backgroundColor={Colors.white}
      className="mb-4 pb-3 rounded-3xl overflow-hidden"
      style={[{ padding: 0, marginBottom: 10, overflow: "hidden" }]}
      shadow
    >
      {cart?.provider && (
        <View className="flex-row items-center bg-cardHeaderBG p-2 border-b border-b-lightGray">
          <TouchableOpacity
            className="flex-1 flex-row items-center"
            onPress={() =>
              router.navigate({
                pathname: SCREENS_PATHS.APP.FACTORY,
                params: {
                  id: cart?.provider?.id,
                  name: cart?.provider?.business_name,
                },
              })
            }
          >
            <Image
              source={{ uri: cart?.provider?.logo }}
              className="w-[60] h-[60] mr-2"
            />
            <Text type="p2" className="flex-1">
              {cart?.provider?.business_name}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => setShowModal(true)}
            className="p-2 border border-lightGray rounded-lg items-center justify-center"
          >
            <FontAwesome name="trash-o" size={22} color={Colors.secondary} />
          </TouchableOpacity>
        </View>
      )}

      {cart?.items?.map((item: any, j: number) => (
        <CartProductItem
          item={item}
          key={j}
          index={j}
          itemsLength={cart?.items?.length}
        />
      ))}

      <View className="px-3">
        <Pressable
          onPress={goToPreOrder}
          text={t("cart.placeOrder")}
          backgroundColor={Colors.secondary}
          className="flex-1 h-[56]"
          rounded={10}
          textStyle={{ color: Colors.white }}
        />
      </View>
      <ConfirmationModal
        title={t("general.doYouWantToDeleteCart")}
        description={t("general.areYouSureToDeleteCart")}
        visible={showModal}
        onCancel={() => setShowModal(false)}
        onConfirm={onDeleteCart}
        icon={<Image source={DeleteGIF} />}
        confirmText={t("general.confirm")}
        cancelText={t("general.cancel")}
        loader={isPending}
      />
    </Card>
  );
};

export default CartItem;
