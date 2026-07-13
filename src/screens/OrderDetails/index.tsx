import { CancelledImage, SARIcon } from "@/assets";
import {
  CancelOrderModal,
  Card,
  Container,
  ImageWithLoader,
  PaddingView,
  Pressable,
  RateOrderModal,
  Skeleton,
  Text,
} from "@/comman";
import {
  OrderProgressBar,
  OrderStatusBar,
  ProviderCard,
} from "@/components/orderComponents";
import { selectIsCartExisting } from "@/features/Cart";
import { showToast } from "@/features/toaster";
import {
  useCartDetails,
  useOrderDetails,
  usePostCancelOffer,
  usePostChatMessage,
  usePostRateOrder,
  useResendDeliveryOtp,
} from "@/hooks/Queries";
import { useAppDispatch, useAppSelector } from "@/hooks/reduxHooks";
import { useIsOnline } from "@/hooks/useIsOnline";
import { useScreenStatusBar } from "@/hooks/useScreenStatusBar";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Linking, Platform, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const StatusHeaderSkeleton = () => (
  <View>
    <Skeleton width="100%" height={50} rounded={12} style={{ marginBottom: 12 }} />
    <Skeleton width="100%" height={50} rounded={12} />
  </View>
);

const OrderDataCardSkeleton = () => (
  <Card
    backgroundColor={Colors?.white}
    style={{ padding: 0 }}
    className="border border-gray"
  >
    <View className="p-3 border-b border-b-gray">
      <Skeleton width={120} height={16} />
    </View>
    <View className="flex-row px-3 py-2 items-center justify-between">
      <Skeleton width={80} height={14} />
      <Skeleton width={100} height={14} />
    </View>
    <View className="flex-row px-3 py-2 items-center justify-between">
      <Skeleton width={80} height={14} />
      <Skeleton width={100} height={14} />
    </View>
    <View className="px-3 py-2">
      <Skeleton width={80} height={14} style={{ marginBottom: 8 }} />
      <Skeleton width="60%" height={14} />
    </View>
  </Card>
);

const ProductItemSkeleton = () => (
  <Card backgroundColor={Colors.white} className="mb-2 border border-gray">
    <View className="flex-row items-center">
      <Skeleton width={80} height={80} rounded={8} style={{ marginEnd: 12 }} />
      <View className="flex-1">
        <Skeleton width="80%" height={14} style={{ marginBottom: 8 }} />
        <Skeleton width="50%" height={12} style={{ marginBottom: 8 }} />
        <Skeleton width="30%" height={12} />
      </View>
    </View>
  </Card>
);

const ProviderCardSkeleton = () => (
  <View className="my-4">
    <Skeleton width={100} height={16} style={{ marginBottom: 8 }} />
    <Card
      backgroundColor={Colors?.white}
      className="border border-gray"
      style={{ padding: 0 }}
    >
      <View className="flex-row items-center p-3">
        <Skeleton width={70} height={70} rounded={8} style={{ marginEnd: 12 }} />
        <View className="flex-1">
          <Skeleton width="60%" height={14} style={{ marginBottom: 8 }} />
          <Skeleton width="40%" height={14} />
        </View>
      </View>
    </Card>
  </View>
);

const OrderSummaryCardSkeleton = () => (
  <View className="mb-4">
    <Card
      backgroundColor={Colors?.white}
      style={{ padding: 0 }}
      className="border border-gray"
    >
      <View className="p-3 border-b border-b-gray">
        <Skeleton width={140} height={18} />
      </View>
      <View className="flex-row px-3 py-2 items-center justify-between">
        <Skeleton width={100} height={14} />
        <Skeleton width={60} height={14} />
      </View>
      <View className="flex-row px-3 py-2 items-center justify-between">
        <Skeleton width={100} height={14} />
        <Skeleton width={60} height={14} />
      </View>
      <View className="flex-row px-3 py-2 items-center justify-between">
        <Skeleton width={100} height={14} />
        <Skeleton width={60} height={14} />
      </View>
      <View className="bg-totalBG flex-row px-3 pt-3 pb-2 items-center justify-between">
        <Skeleton width={80} height={16} />
        <Skeleton width={70} height={16} />
      </View>
    </Card>
  </View>
);

const OrderDetails = () => {
  const { id, addressId, addressDesc } = useLocalSearchParams();
  const cartId = Number(id);
  const isCartExisting = useAppSelector((state) =>
    selectIsCartExisting(state, cartId),
  );
  const { data: cart } = useCartDetails(cartId, isCartExisting);

  const cartDetails = cart?.cart ?? cart;

  const [showRateModal, setShowRateModal] = useState(false);
  const [comment, setComment] = useState("");
  const [rate, setRate] = useState(0);
  const {
    data: orderDetails,
    isPending,
    refetch,
  } = useOrderDetails(Number(id));
  const { t } = useTranslation();
  const { mutate: rateOrder, isPending: isRatePending } = usePostRateOrder();
  const { mutate: cancelOffer, isPending: isCancelPending } =
    usePostCancelOffer();
  const { mutate: resendDeliveryOtp, isPending: isResendOtpPending } =
    useResendDeliveryOtp();
  const { mutate: sendChatMessage, isPending: isSendOtpPending } =
    usePostChatMessage(orderDetails?.chatRoom?.id);
  const [showModal, setShowModal] = useState(false);
  const [cancelReason, setCancelReason] = useState("");
  const dispatch = useAppDispatch();
  const isOnline = useIsOnline();
  const router = useRouter();
  const location = useAppSelector((state) => state.location);
  const { defaultAddress } = useAppSelector((state) => state.location);
  const [shippingAddress, setShippingAddress] = useState(defaultAddress);
  const [paymentMethod, setPaymentMethod] = useState<string>("bank_transfer");
  const [showBankModal, setShowBankModal] = useState(false);
  useScreenStatusBar({ style: "dark" });

  const onCancelOrder = () => {
    const request = {
      orderId: orderDetails?.id,
      reason: cancelReason,
    };

    cancelOffer(request, {
      onSuccess: () => {
        setShowModal(false);
        setCancelReason("");
      },
    });
  };

  const onRateOrder = () => {
    const request = {
      order_id: orderDetails?.id,
      provider_id: orderDetails?.provider?.id,
      rating: rate ?? null,
      comment,
    };

    rateOrder(request, {
      onSuccess: (data) => {
        setShowRateModal(false);
        setComment("");
        setRate(0);
        dispatch(showToast(data?.message));
      },
    });
  };

  const handleRefresh = async () => {
    await refetch();
  };

  const onSendOtpToProvider = () => {
    const otp = orderDetails?.delivery_confirmation?.otp_code;
    if (!orderDetails?.chatRoom?.id || !otp) return;

    sendChatMessage(t("orders.otpChatMessage", { otp }), {
      onSuccess: () => dispatch(showToast(t("orders.otpSentToProvider"))),
    });
  };
  const goToMyAddress = () => {
    if (shippingAddress) {
      router.navigate({
        pathname: SCREENS_PATHS.APP.MYADDRESSES,
        params: {
          screenName: "preorder",
          id,
          addressDesc,
          addressId,
        },
      });
    } else {
      router.navigate(SCREENS_PATHS.APP.LOCATION);
    }
  };
  const openLocationOnMap = async () => {
    const origin = `${location?.latitude},${location?.longitude}`;
    const destination = `${orderDetails?.delivery?.latitude},${orderDetails?.delivery?.longitude}`;

    const gmAppUrl = `comgooglemaps://?saddr=${encodeURIComponent(origin)}&daddr=${encodeURIComponent(destination)}&directionsmode=driving`;
    const gmWebUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=driving`;

    if (Platform.OS === "ios") {
      const canOpen = await Linking.canOpenURL(gmAppUrl);
      if (canOpen) {
        await Linking.openURL(gmAppUrl);
        return;
      }
    }

    await Linking.openURL(gmWebUrl);
  };
  console.log(orderDetails);
  return (
    <SafeAreaView className="flex-1 bg-white">
      <Container
        refreshingExternal={isPending}
        onRefresh={handleRefresh}
        className="mt-[65]"
      >
        <PaddingView>
          {/* status bar section */}
          {isPending ? (
            <StatusHeaderSkeleton />
          ) : (
            <>
          <OrderStatusBar orderDetails={orderDetails} userRole="client" />
          {orderDetails?.status === "cancelled" && (
            <Card
              backgroundColor={Colors?.white}
              style={{ padding: 0 }}
              className="border border-gray"
            >
              <View className="flex-row items-center p-3 border-b border-b-gray gap-2">
                <ImageWithLoader source={CancelledImage} className="w-8 h-8" />
                <Text type="h5" className="text-error my-1">
                  {t("orders.cancelledReason")}
                </Text>
              </View>
              <View className="p-3">
                <Text type="p2" className="text-error">
                  {orderDetails?.cancellation?.reason}
                </Text>
              </View>
            </Card>
          )}

          {orderDetails?.status === "rejected" && (
            <Card
              backgroundColor={Colors?.white}
              style={{ padding: 0 }}
              className="border border-gray"
            >
              <View className="flex-row items-center p-3 border-b border-b-gray">
                <ImageWithLoader
                  source={CancelledImage}
                  className="w-8 h-8 me-2"
                />
                <Text type="h5" className="text-secondary my-1">
                  {t("orders.rejectionReason")}
                </Text>
              </View>
              <View className="p-3">
                <Text type="p2" className="text-error">
                  {orderDetails?.rejection?.reason}
                </Text>
              </View>
            </Card>
          )}
          {/* Progress bar section */}
          <OrderProgressBar orderDetails={orderDetails} userRole="client" />

          {orderDetails?.delivery_confirmation && (
            <Card
              backgroundColor={Colors?.white}
              style={{ padding: 0 }}
              className="border border-secondary mt-3"
            >
              <View className="flex-row items-center p-3 border-b border-b-gray gap-2">
                <Ionicons
                  name="cube-outline"
                  size={20}
                  color={Colors.secondary}
                />
                <Text type="h5" className="text-secondary my-1">
                  {t("orders.deliveryOtpCardTitle")}
                </Text>
              </View>
              <View className="p-3 items-center">
                <Text type="p3" className="text-textDarkGray text-center mb-3">
                  {t("orders.deliveryOtpCardBody")}
                </Text>
                <Text
                  type="h2"
                  className="text-secondary tracking-[6px]"
                  style={{ letterSpacing: 6 }}
                >
                  {orderDetails?.delivery_confirmation?.otp_code}
                </Text>
                <Pressable
                  loader={isSendOtpPending}
                  text={t("orders.sendOtpToProvider")}
                  icon={
                    <Ionicons
                      name="paper-plane-outline"
                      size={18}
                      color={Colors.background}
                    />
                  }
                  onPress={onSendOtpToProvider}
                  backgroundColor={Colors.secondary}
                  textStyle={{ color: Colors.background }}
                  rounded={30}
                  className="mt-3 h-[44px] w-full"
                />
                <Pressable
                  loader={isResendOtpPending}
                  text={t("orders.resendDeliveryOtp")}
                  onPress={() =>
                    resendDeliveryOtp(orderDetails?.id, {
                      onSuccess: (data: any) =>
                        dispatch(showToast(data?.message)),
                    })
                  }
                  backgroundColor="transparent"
                  textStyle={{ color: Colors.secondary }}
                  className="mt-2"
                />
              </View>
            </Card>
          )}
            </>
          )}

          <View className="mb-8 mt-3">
            {/* Order deatails section  */}
            {isPending ? (
              <OrderDataCardSkeleton />
            ) : (
            <Card
              backgroundColor={Colors?.white}
              style={{ padding: 0 }}
              className="border border-gray"
            >
              <View className="p-3 border-b border-b-gray justify-center">
                <Text type="h5" className="text-textDarkGray my-1">
                  {t("orders.orderData")}
                </Text>
              </View>
              <View className="flex-row px-3 py-2">
                <Text type="p2" className="flex-1 text-mainTextColor">
                  {t("orders.orderNo")} :
                </Text>
                <Text type="p2" className="text-textDarkGray">
                  #{orderDetails?.order_number}
                </Text>
              </View>
              <View className="flex-row px-3 py-2">
                <Text type="p2" className="flex-1 text-mainTextColor">
                  {t("orders.date")} :
                </Text>
                <Text type="p2" className="text-textDarkGray">
                  {orderDetails?.timestamps?.created_at}
                </Text>
              </View>
              <View className="px-3 py-2">
                <Text type="p2" className="flex-1 text-mainTextColor">
                  {t("orders.address")} :
                </Text>
                <Pressable onPress={openLocationOnMap} className="p-1 my-2">
                  <Text type="p3" className="text-textDarkGray underline">
                    {orderDetails?.delivery?.address ?? t("orders.showOnMap")}
                  </Text>
                </Pressable>
              </View>
            </Card>
            )}
          </View>

          {/* ///// Products Section */}
          <View className="mb-3">
            <Text type="h5" className="text-textDarkGray my-2">
              {t("orders.products")}
            </Text>
            {isPending ? (
              <>
                <ProductItemSkeleton />
                <ProductItemSkeleton />
                <ProductItemSkeleton />
              </>
            ) : (
              orderDetails &&
              orderDetails?.items?.map((item: any, i: number) => (
                <Card
                  backgroundColor={Colors.white}
                  key={i}
                  className="mb-2 border border-gray"
                  onPress={() =>
                    router.navigate({
                      pathname: SCREENS_PATHS.APP.PRODUCT,
                      params: {
                        id: item?.product_id,
                        name: item?.name,
                        type: item?.type,
                      },
                    })
                  }
                >
                  <View className="flex-row items-center">
                    <View className="me-3 border border-gray rounded-md overflow-hidden">
                      <ImageWithLoader
                        source={{ uri: item?.image }}
                        className="h-[80] w-[80]"
                      />
                    </View>
                    <View className="flex-1">
                      <Text type="p2" className="text-mainTextColor">
                        {item?.name?.length > 25
                          ? item?.name.slice(0, 25) + "..."
                          : item?.name}
                      </Text>
                      <Text type="p4" className="text-lightTextGray my-1">
                        {t("products.size")}
                        <Text type="p4" className="text-lightTextGray">
                          ( {item?.dimensions?.label} )
                        </Text>
                      </Text>
                      <Text type="p4" className="text-lightTextGray">
                        {item?.quantity} {t("orders.unit")}
                      </Text>
                    </View>
                  </View>
                </Card>
              ))
            )}
          </View>

          {/* Provider Section  */}
          {isPending ? (
            <>
              <ProviderCardSkeleton />
              <OrderSummaryCardSkeleton />
            </>
          ) : (
            <>
          <ProviderCard orderDetails={orderDetails} cart={cartDetails} />
          {orderDetails?.pricing && (
            <View className="mb-4">
              <Card
                backgroundColor={Colors?.white}
                style={{ padding: 0 }}
                className="border border-gray"
              >
                <View className="p-3 border-b border-b-gray justify-center">
                  <Text type="h3" className="text-textDarkGray my-1">
                    {t("orders.orderSummary")}
                  </Text>
                </View>
                <View className="flex-row px-3 py-2">
                  <Text type="p2" className="flex-1 text-mainTextColor">
                    {t("orders.orderPrice")} :
                  </Text>
                  <Text type="p2" className="text-textDarkGray me-1">
                    {orderDetails?.pricing?.subtotal}
                  </Text>
                  <SARIcon width={15} height={15} />
                </View>
                <View className="flex-row px-3 py-2">
                  <Text type="p2" className="flex-1 text-mainTextColor">
                    {t("orders.shippingPrice")} :
                  </Text>
                  <Text type="p2" className="text-textDarkGray me-1">
                    {orderDetails?.pricing?.shipping_fee}
                  </Text>
                  <SARIcon width={15} height={15} />
                </View>
                <View className="flex-row px-3 py-2">
                  <Text type="p2" className="flex-1 text-mainTextColor">
                    {t("orders.vat")} ({orderDetails?.pricing?.tax_percentage}%)
                    :
                  </Text>
                  <Text type="p2" className="text-textDarkGray me-1">
                    {orderDetails?.pricing?.tax}
                  </Text>
                  <SARIcon width={15} height={15} />
                </View>
                {orderDetails?.pricing?.discount > 0 && (
                  <View className="flex-row px-3 py-2">
                    <Text type="p2" className="flex-1 text-mainTextColor">
                      {t("orders.discount")} :
                    </Text>
                    <Text type="p2" className="text-secondary me-1">
                      -{orderDetails?.pricing?.discount}
                    </Text>
                    <SARIcon width={15} height={15} />
                  </View>
                )}

                <View className="bg-totalBG flex-row px-3 pt-3 pb-2">
                  <Text type="h5" className="flex-1">
                    {t("orders.total")} :
                  </Text>
                  <Text type="p1" className="me-1">
                    {orderDetails?.pricing?.total}
                  </Text>
                  <SARIcon width={15} height={15} />
                </View>
              </Card>
            </View>
          )}
            </>
          )}
        </PaddingView>
      </Container>

      {(orderDetails?.status === "pending" ||
        (orderDetails?.status === "delivered" &&
          orderDetails?.actions?.can_rate)) && (
        <View className="bg-background w-full px-6 py-4 border-t border-t-gray">
          {orderDetails?.status === "delivered" ? (
            <Pressable
              onPress={() => setShowRateModal(true)}
              text={t("orders.rateOrder")}
              backgroundColor={Colors.secondary}
              textStyle={{ color: Colors.background }}
              textSize="p1"
              className="h-[56px]"
              rounded={30}
              loader={isPending}
            />
          ) : (
            <Pressable
              onPress={() => setShowModal(true)}
              text={t("orders.cancelOrder")}
              backgroundColor={Colors.gray}
              textStyle={{ color: Colors.darkGray }}
              textSize="p9"
              className="h-[46px] w-[100%] justify-center items-center"
              rounded={10}
              loader={isPending}
            />
          )}
        </View>
      )}
      <RateOrderModal
        loader={isRatePending}
        visible={showRateModal}
        onCancel={() => setShowRateModal(false)}
        onConfirm={onRateOrder}
        onTextChange={setComment}
        onRateChange={setRate}
      />
      <CancelOrderModal
        loader={isCancelPending}
        visible={showModal}
        onCancel={() => setShowModal(false)}
        onConfirm={onCancelOrder}
        onChange={setCancelReason}
      />
    </SafeAreaView>
  );
};

export default OrderDetails;
