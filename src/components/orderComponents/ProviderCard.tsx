import { CancelledImage, SARIcon } from "@/assets";
import {
  CancelOrderModal,
  Card,
  ImageWithLoader,
  Pressable,
  ReceiptUploaderModal,
  Text,
} from "@/comman";
import { AppBottomSheetRef } from "@/comman/AppBottomSheetModal";
import { selectIsCartExisting } from "@/features/Cart";
import { usePostAcceptOffer, usePostCancelOffer } from "@/hooks/Queries";
import { useAppSelector } from "@/hooks/reduxHooks";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import AntDesign from "@expo/vector-icons/AntDesign";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { View } from "react-native";

export const ProviderCard = ({
  orderDetails,
  cart,
}: {
  orderDetails: any;
  cart: any;
}) => {
  const cartDetails = cart;
  const [cancelReason, setCancelReason] = useState("");
  const [showModal, setShowModal] = useState(false);
  const { id, addressId, addressDesc } = useLocalSearchParams();
  const [selectedOffer, setSelectedOffer] = useState<any>(null);
  const cartId = Number(id);
  const isCartExisting = useAppSelector((state) =>
    selectIsCartExisting(state, cartId),
  );

  const receiptUploaderModalRef = useRef<AppBottomSheetRef>(null);
  const { mutate: cancelOffer, isPending: isCancelPending } =
    usePostCancelOffer();
  const { mutate: acceptOffer, isPending: isAcceptPending } =
    usePostAcceptOffer(orderDetails?.id, selectedOffer);
  const { t } = useTranslation();
  const router = useRouter();

  const onCancelOffer = () => {
    const request = {
      orderId: orderDetails?.id,
      offerId: selectedOffer,
      status: "rejected",
      reason: cancelReason,
    };

    cancelOffer(request, {
      onSuccess: () => {
        setShowModal(false);
        setCancelReason("");
      },
    });
  };

  const goToPaymentMethod = () => {
    router.navigate({
      pathname: SCREENS_PATHS.APP.PAYMENT_METHOD,
      params: {
        selectedOffer: selectedOffer?.id,
      },
    });
  };
  const openReceiptUploaderModal = (offerId: number) => {
    setSelectedOffer(offerId);
    if (orderDetails?.payment?.method === "bank_transfer") {
      receiptUploaderModalRef.current?.present();
    } else {
      const formData = new FormData();
      formData.append("payment_method", orderDetails?.payment?.method);
      acceptOffer(formData);
    }
  };

  const onAcceptOffer = () => {
    setSelectedOffer(null);
    receiptUploaderModalRef.current?.close();
  };

  const openCancelOfferModal = (offerId: number) => {
    setShowModal(true);
    setSelectedOffer(offerId);
  };

  return (
    <View className="my-4">
      {orderDetails?.providers?.length > 0 && (
        <Text type="h5" className="text-textDarkGray my-2">
          {t("orders.provider")}
        </Text>
      )}
      {orderDetails?.providers &&
        orderDetails?.providers?.length > 0 &&
        orderDetails?.providers?.map((provider: any, i: number) => (
          <Card
            key={i}
            backgroundColor={Colors?.white}
            className="border border-gray"
            style={{ padding: 0 }}
            onPress={() =>
              router.navigate({
                pathname: SCREENS_PATHS.APP.FACTORY,
                params: { id: provider?.id, name: provider?.business_name },
              })
            }
          >
            <View
              className={`flex-row items-center p-3 ${orderDetails?.offer && orderDetails?.status === "pending" ? "border-b border-b-gray" : ""}`}
            >
              <View className="border border-gray rounded rounded-lg overflow-hidden bg-screenBG me-3">
                <ImageWithLoader
                  source={{ uri: provider?.logo }}
                  className="h-[70] w-[70]"
                />
              </View>
              <View className="flex-1">
                <Text type="p2" className="text-textDarkGray">
                  {provider?.business_name}
                </Text>
                {provider?.offer && (
                  <>
                    <View className="flex-row items-center">
                      <Text type="p2" className="me-2 mt-1 text-secondary">
                        {provider?.offer?.final_price}
                      </Text>
                      <SARIcon color={Colors?.secondary} />
                    </View>
                    <Text type="p3" className="text-lightTextGray">
                      {provider?.offer?.details}
                    </Text>
                  </>
                )}
              </View>
              {["delivered", "processing", "shipped"].includes(
                orderDetails?.status as string,
              ) && (
                <Pressable
                  icon={
                    <Ionicons
                      name="chatbubbles"
                      size={24}
                      color={Colors.tabsHeaderBackground}
                    />
                  }
                  onPress={() =>
                    router.navigate({
                      pathname: SCREENS_PATHS.APP.CHAT,
                      params: {
                        roomId: orderDetails?.chatRoom?.id,
                        status: orderDetails?.chatRoom?.status,
                      },
                    })
                  }
                  backgroundColor={Colors.white}
                  className="w-[40] h-[40] justify-center items-center border border-gray rounded-full"
                />
              )}
            </View>
            {provider?.offer &&
              provider?.offer?.status === "pending" &&
              orderDetails?.status !== "cancelled" && (
                <View className="p-4">
                  {provider?.offer?.rejection_reason && (
                    <View className="flex-row items-center gap-2 mb-2">
                      <ImageWithLoader
                        source={CancelledImage}
                        className="w-8 h-8"
                      />
                      <Text type="p3" className="text-secondary max-w-[80%]">
                        {provider?.offer?.rejection_reason}
                      </Text>
                    </View>
                  )}
                  <View className="flex-1 flex-row items-center justify-between">
                    <Pressable
                      text={t("orders.accept")}
                      backgroundColor={Colors?.green}
                      textStyle={{ color: Colors?.white }}
                      onPress={() =>
                        openReceiptUploaderModal(provider?.offer?.id)
                      }
                      className="w-[70%] h-[40] px-4"
                    />
                    <Pressable
                      text={t("orders.reject")}
                      backgroundColor={Colors?.lightGray}
                      textStyle={{ color: Colors?.darkGray }}
                      onPress={() => openCancelOfferModal(provider?.offer?.id)}
                      className="w-[25%] h-[40] px-4"
                      loader={isCancelPending}
                    />
                  </View>
                </View>
              )}

            {provider?.offer &&
              provider?.offer?.status === "pending_payment_verification" && (
                <View className="flex-1 flex-row items-center justify-center p-4 gap-1">
                  <AntDesign
                    name="clock-circle"
                    size={20}
                    color={Colors.secondary}
                    className="w-[25]"
                  />
                  <Text type="p2" className="text-secondary">
                    {t("orders.pendingPaymentVerification")}
                  </Text>
                </View>
              )}
          </Card>
        ))}
      <CancelOrderModal
        loader={isCancelPending}
        visible={showModal}
        onCancel={() => {
          setShowModal(false);
          setSelectedOffer(null);
          setCancelReason("");
        }}
        onConfirm={onCancelOffer}
        onChange={setCancelReason}
      />
      <ReceiptUploaderModal
        ref={receiptUploaderModalRef}
        onConfirm={onAcceptOffer}
        orderId={orderDetails?.id}
        offerId={selectedOffer}
        cartId={orderDetails?.cart_id}
      />
    </View>
  );
};
