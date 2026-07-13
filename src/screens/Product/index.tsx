import { CartGIF } from "@/assets";
import {
  Card,
  ConfirmationModal,
  Container,
  ImageWithLoader,
  KeyboardAvoidingView,
  PaddingView,
  Text,
} from "@/comman";
import { QuantityCounter } from "@/components";
import { useProductDetails } from "@/hooks/Queries";
import { useAppSelector } from "@/hooks/reduxHooks";
import { useScreenStatusBar } from "@/hooks/useScreenStatusBar";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, View } from "react-native";

const Product = () => {
  const { t } = useTranslation();
  const { id, type } = useLocalSearchParams<{ id: string; type: string }>();
  const productId = Number(id);
  const { data: product } = useProductDetails(productId, type);
  const [showModal, setShowModal] = useState(false);
  const router = useRouter();
  const { isAuthed } = useAppSelector((state) => state.auth);
  useScreenStatusBar({ style: "dark" });

  return (
    <KeyboardAvoidingView
      className="bg-screenBG flex-1 mt-28"
      screenName="Product"
    >
      <Container className="flex-1">
        <ImageWithLoader
          source={{ uri: product?.image }}
          className="w-full h-[250] mt-6"
          resizeMode="contain"
        />
        <PaddingView>
          <Card
            backgroundColor={Colors.white}
            className="border border-lightGray mt-20"
          >
            <View className="flex-row items-center">
              <Text type="h5" className="my-4 me-1">
                {product?.name}
              </Text>
              <Text type="p4" className="my-4 text-lightTextGray">
                {t("products.size")} ({product?.dimensions?.label})
              </Text>
            </View>
            {product?.category?.name && (
              <Text type="p4" className="mb-2 text-lightTextGray">
                {t("products.category")}: {product.category.name}
              </Text>
            )}
            <Text type="p3">{product?.description}</Text>
          </Card>
        </PaddingView>
      </Container>
      {isAuthed && (
        <View className="flex-row bg-background w-full h-[100] bottom-5">
          <QuantityCounter
            productId={product?.id}
            type={product?.type}
            quantity={product?.cart_quantity}
            containerClassName="px-2 py-2"
            cardClassName="px-4 py-4"
            className="w-[130] h-[20]"
            iconSize={20}
            onFinished={() => setShowModal(true)}
            showAddButton
          />
        </View>
      )}
      <ConfirmationModal
        title={t("cart.productAddedToCart")}
        description={t("cart.productAddedToCartDescription")}
        visible={showModal}
        icon={<Image source={CartGIF} className="w-[120] h-[128]" />}
        confirmText={t("cart.viewCart")}
        cancelText={t("cart.continueShopping")}
        onCancel={() => {
          setShowModal(false);
          router.back();
        }}
        onConfirm={() => {
          setShowModal(false);
          router.navigate(SCREENS_PATHS.APP.CART);
        }}
      />
    </KeyboardAvoidingView>
  );
};

export default Product;
