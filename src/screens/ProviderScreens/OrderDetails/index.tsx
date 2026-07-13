import {
  CancelledImage,
  SARIcon,
  UserCardShapeImage,
  WaitingOfferIcon,
} from "@/assets";
import {
  CancelOrderModal,
  Card,
  ConfirmDeliveryModal,
  Container,
  PaddingView,
  Pressable,
  RateOrderModal,
  SendOfferModal,
  Text,
} from "@/comman";
import { AppBottomSheetRef } from "@/comman/AppBottomSheetModal";
import { OrderProgressBar } from "@/components/orderComponents";
import { showToast } from "@/features/toaster";
import {
  useOrderDetails,
  useOrderStatuses,
  usePostCancelOffer,
  usePostRateOrder,
  usePostSendOffer,
  useResendDeliveryOtp,
  useUpdateOrderStatus,
} from "@/hooks/Queries";
import { useSubmitProviderInvoice } from "@/hooks/Queries/Provider/useProviderInvoices";
import { useAppDispatch, useAppSelector } from "@/hooks/reduxHooks";
import { useIsOnline } from "@/hooks/useIsOnline";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import Ionicons from "@expo/vector-icons/Ionicons";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Image, Linking, Platform, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const OrderDetails = () => {
  const { id } = useLocalSearchParams();
  const [showModal, setShowModal] = useState(false);
  const [showRateModal, setShowRateModal] = useState(false);
  const [showDeliveryModal, setShowDeliveryModal] = useState(false);
  const [deliveryOtp, setDeliveryOtp] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const [comment, setComment] = useState("");
  const [rate, setRate] = useState(0);
  const [invoiceAsset, setInvoiceAsset] = useState<{ uri: string; mimeType: string; name?: string; isPdf?: boolean } | null>(null);
  const [invoiceUploaded, setInvoiceUploaded] = useState(false);
  const {
    data: orderDetails,
    isPending,
    refetch,
  } = useOrderDetails(Number(id), true);
  const { t } = useTranslation();
  const { mutate: sendOffer, isPending: isOfferPending } = usePostSendOffer();
  const { mutate: cancelOffer, isPending: isCancelPending } =
    usePostCancelOffer(true);
  const { mutate: rateOrder, isPending: isRatePending } = usePostRateOrder();
  const { mutate: updateOrderStatus, isPending: isUpdateOrderStatusPending } =
    useUpdateOrderStatus(true);
  const { mutate: resendDeliveryOtp, isPending: isResendOtpPending } =
    useResendDeliveryOtp(true);
  const { mutate: submitInvoice, isPending: isInvoicePending } =
    useSubmitProviderInvoice();
  const location = useAppSelector((state) => state.location);
  const dispatch = useAppDispatch();
  const { data: orderStatuses } = useOrderStatuses();
  const isOnline = useIsOnline();
  const router = useRouter();
  const sendOfferModalRef = useRef<AppBottomSheetRef>(null);

  const openOfferModal = () => {
    sendOfferModalRef.current?.present();
  };

  const onSendOffer = (data: any) => {
    const request = {
      orderId: orderDetails?.id,
      data: {
        total_price: data?.offerPrice,
        details: data?.offerNotes,
      },
    };
    sendOffer(request, {
      onSuccess: () => {
        sendOfferModalRef.current?.close();
      },
    });
  };

  const onCancelOffer = () => {
    cancelOffer(
      { reason: cancelReason, orderId: orderDetails?.id },
      {
        onSuccess: () => {
          setShowModal(false);
        },
      },
    );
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

  const onConfirmDelivery = () => {
    updateOrderStatus(
      {
        orderId: orderDetails?.id,
        data: { status: "delivered", otp_code: deliveryOtp },
      },
      {
        onSuccess: () => {
          setShowDeliveryModal(false);
          setDeliveryOtp("");
        },
        onError: () => setDeliveryOtp(""),
      },
    );
  };

  const onResendDeliveryOtp = () => {
    resendDeliveryOtp(orderDetails?.id, {
      onSuccess: (data) => dispatch(showToast(data?.message)),
    });
  };

  const pickInvoiceImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(t("general.permissionDenied"), t("general.allowPhotos"));
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: false,
      quality: 0.9,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    setInvoiceAsset({
      uri: asset.uri,
      mimeType: asset.mimeType ?? "image/jpeg",
      isPdf: false,
    });
  };

  const pickInvoicePdf = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: "application/pdf",
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    setInvoiceAsset({
      uri: asset.uri,
      mimeType: "application/pdf",
      name: asset.name,
      isPdf: true,
    });
  };

  const onSubmitInvoice = () => {
    if (!invoiceAsset) return;
    submitInvoice(
      {
        orderId: orderDetails?.id,
        imageUri: invoiceAsset.uri,
        mimeType: invoiceAsset.mimeType,
        fileName: invoiceAsset.name,
      },
      {
        onSuccess: (res: any) => {
          dispatch(showToast(res?.message ?? "تم رفع الفاتورة بنجاح"));
          setInvoiceUploaded(true);
          setInvoiceAsset(null);
        },
        onError: (err: any) => {
          dispatch(showToast(err?.response?.data?.message ?? t("general.error")));
        },
      },
    );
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

  return (
    <>
      <SafeAreaView className="flex-1 bg-white">
        <Container
          loading={isPending}
          className={isOnline ? "mt-20" : "mt-28"}
          refreshingExternal={isPending}
          onRefresh={handleRefresh}
        >
          <PaddingView>
            {orderDetails?.status === "pending" &&
              !orderDetails?.waiting_offer && (
                <Card
                  backgroundColor={Colors.green}
                  className="h-[56] justify-center"
                >
                  <View className="flex-row items-center">
                    <WaitingOfferIcon width={24} height={24} />
                    <Text type="h5" className="text-white mt-2 ms-2">
                      {t("orders.waitingOfferAccept")}
                    </Text>
                  </View>
                </Card>
              )}
            {orderDetails?.status === "pending" &&
              orderDetails?.waiting_offer && (
                <Card
                  backgroundColor={Colors.green}
                  className="h-[56] justify-center"
                >
                  <View className="flex-row items-center">
                    <Ionicons
                      name="alarm-outline"
                      size={24}
                      color={Colors?.white}
                    />
                    <Text type="h5" className="text-white mt-2 ms-2">
                      {orderDetails?.status_label}
                    </Text>
                  </View>
                </Card>
              )}

            {orderDetails?.status === "cancelled" && (
              <Card
                backgroundColor={Colors?.white}
                style={{ padding: 0 }}
                className="border border-gray"
              >
                <View className="flex-row items-center p-3 border-b border-b-gray">
                  <Image source={CancelledImage} className="w-8 h-8 me-2" />
                  <Text type="h5" className="text-secondary my-1">
                    {t("orders.cancelledReason")}
                  </Text>
                </View>
                <View className="p-3">
                  <Text type="p2" className="text-error">
                    {orderDetails?.cancellation?.reason ?? t("orders.noReason")}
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
                  <Image source={CancelledImage} className="w-8 h-8 me-2" />
                  <Text type="h5" className="text-error my-1">
                    {t("orders.rejectionReason")}
                  </Text>
                </View>
                <View className="p-3">
                  <Text type="p2" className="text-error">
                    {orderDetails?.rejection?.reason ?? t("orders.noReason")}
                  </Text>
                </View>
              </Card>
            )}

            <OrderProgressBar orderDetails={orderDetails} userRole="provider" />

            <View className="my-4">
              <Text type="h5" className="text-textDarkGray my-2">
                {t("orders.client")}
              </Text>
              <Card
                backgroundColor={Colors?.white}
                className="border border-gray"
                style={{ padding: 0 }}
              >
                <View className={`flex-row items-center p-3`}>
                  <View className="border border-gray rounded rounded-[50] overflow-hidden bg-screenBG me-3">
                    <Image
                      source={{ uri: orderDetails?.user?.avatar }}
                      className="h-[60] w-[60]"
                    />
                  </View>
                  <View className="flex-1">
                    <Text type="p2" className="text-lightTextGray">
                      {t("orders.name")}:
                    </Text>
                    <Text type="p2" className="text-textDarkGray">
                      {orderDetails?.user?.name}
                    </Text>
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
                          pathname: SCREENS_PATHS.PROVIDER.CHAT,
                          params: {
                            roomId: orderDetails?.chatRoom?.id,
                            status: orderDetails?.chatRoom?.status,
                          },
                        })
                      }
                      backgroundColor={Colors.white}
                      className="w-[40] h-[40] justify-center items-center border border-gray rounded-full z-10"
                    />
                  )}
                </View>
                <Image
                  source={UserCardShapeImage}
                  className="absolute right-0 bottom-0"
                />
              </Card>
            </View>

            <View className="mb-3">
              <Text type="h5" className="text-textDarkGray my-2">
                {t("orders.products")}
              </Text>
              {orderDetails &&
                orderDetails?.items?.map((item: any, i: number) => (
                  <Card
                    backgroundColor={Colors.white}
                    key={i}
                    className="mb-2 border border-gray"
                    onPress={() => {
                      // Order items carry the base `product_id`, but GET /products/{id}
                      // resolves by the PROVIDER-product id (`provider_product_id`) —
                      // passing product_id 404s. Guard null (product removed from the
                      // catalogue) so we never navigate to a broken route.
                      if (!item?.provider_product_id) return;
                      router.navigate({
                        pathname: SCREENS_PATHS.APP.PRODUCT,
                        params: {
                          id: item?.provider_product_id,
                        },
                      });
                    }}
                  >
                    <View className="flex-row items-center">
                      <View className="me-3 border border-gray rounded-md overflow-hidden">
                        <Image
                          source={{ uri: item?.image }}
                          className="h-[80] w-[80]"
                        />
                      </View>
                      <View>
                        <Text type="p2" className="text-mainTextColor">
                          {item?.name?.length > 25
                            ? item?.name.slice(0, 25) + "..."
                            : item?.name}
                        </Text>
                        <Text type="p4" className="text-lightTextGray my-1">
                          {t("products.size")}( {item?.dimensions?.label}
                          {item?.dimensions?.unit} )
                        </Text>
                        <Text type="p3">
                          {t("orders.quantity")}: {item?.quantity}
                        </Text>
                      </View>
                    </View>
                  </Card>
                ))}
            </View>

            <View className="mb-3">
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
                  <Pressable onPress={openLocationOnMap} className="p-1">
                    <Text type="p3" className="text-textDarkGray underline">
                      {orderDetails?.delivery?.address ?? t("orders.showOnMap")}
                    </Text>
                  </Pressable>
                </View>
              </Card>
            </View>

            {orderDetails?.offer && (
              <View className="mb-3">
                <Card
                  backgroundColor={Colors?.white}
                  style={{ padding: 0 }}
                  className="border border-gray"
                >
                  <View className="p-3 border-b border-b-gray justify-center">
                    <Text type="h5" className="text-textDarkGray my-1">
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
                      {t("orders.vat")} ({orderDetails?.pricing?.tax_percentage}
                      %) :
                    </Text>
                    <Text type="p2" className="text-textDarkGray me-1">
                      {orderDetails?.pricing?.tax}
                    </Text>
                    <SARIcon width={15} height={15} />
                  </View>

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
            {/* Invoice upload — visible only for delivered orders */}
            {orderDetails?.status === "delivered" && (
              <View className="mb-4">
                <Text type="h5" className="text-textDarkGray my-2">
                  رفع الفاتورة
                </Text>
                <Card
                  backgroundColor={Colors.white}
                  className="border border-gray"
                  style={{ padding: 16 }}
                >
                  {invoiceUploaded ? (
                    <View className="items-center gap-2 py-2">
                      <Ionicons name="checkmark-circle" size={40} color={Colors.green} />
                      <Text type="p2" className="text-green-600">
                        تم رفع الفاتورة بنجاح
                      </Text>
                      <Text type="p4" className="text-lightTextGray text-center">
                        سيتم مراجعتها من قبل الإدارة
                      </Text>
                    </View>
                  ) : (
                    <>
                      {invoiceAsset ? (
                        <View className="gap-3">
                          {invoiceAsset.isPdf ? (
                            <View className="flex-row items-center gap-3 bg-screenBG rounded-xl p-4 border border-gray">
                              <Ionicons name="document-text" size={40} color={Colors.secondary} />
                              <View className="flex-1">
                                <Text type="p3" className="text-mainTextColor" numberOfLines={1}>
                                  {invoiceAsset.name ?? "invoice.pdf"}
                                </Text>
                                <Text type="p5" className="text-lightTextGray">PDF</Text>
                              </View>
                            </View>
                          ) : (
                            <Image
                              source={{ uri: invoiceAsset.uri }}
                              className="w-full h-[160] rounded-xl"
                              resizeMode="cover"
                            />
                          )}
                          <View className="flex-row gap-3 w-full">
                            <TouchableOpacity
                              onPress={() => setInvoiceAsset(null)}
                              className="flex-1 h-11 rounded-xl border border-gray items-center justify-center bg-white"
                            >
                              <Text type="p3" className="text-lightTextGray">
                                تغيير الملف
                              </Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                              onPress={onSubmitInvoice}
                              disabled={isInvoicePending}
                              className="flex-1 h-11 rounded-xl items-center justify-center"
                              style={{ backgroundColor: Colors.secondary }}
                            >
                              <Text type="p3" className="text-white">
                                {isInvoicePending ? "جارٍ الرفع..." : "إرسال الفاتورة"}
                              </Text>
                            </TouchableOpacity>
                          </View>
                        </View>
                      ) : (
                        <View className="gap-3">
                          <TouchableOpacity
                            onPress={pickInvoiceImage}
                            className="flex-row items-center justify-center gap-2 border border-gray rounded-xl py-4 bg-screenBG"
                          >
                            <Ionicons name="image-outline" size={22} color={Colors.secondary} />
                            <Text type="p3" className="text-secondary">
                              اختر صورة (JPG / PNG)
                            </Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            onPress={pickInvoicePdf}
                            className="flex-row items-center justify-center gap-2 border border-gray rounded-xl py-4 bg-screenBG"
                          >
                            <Ionicons name="document-text-outline" size={22} color={Colors.secondary} />
                            <Text type="p3" className="text-secondary">
                              اختر ملف PDF
                            </Text>
                          </TouchableOpacity>
                        </View>
                      )}
                    </>
                  )}
                </Card>
              </View>
            )}
          </PaddingView>
        </Container>

        {(orderDetails?.waiting_offer ||
          orderDetails?.status === "processing" ||
          orderDetails?.status === "pending" ||
          orderDetails?.status === "shipped") && (
          <View className="flex-row bg-background w-full px-6 py-4 gap-3 border-t border-t-gray">
            {orderDetails?.waiting_offer && (
              <Pressable
                onPress={openOfferModal}
                text={t("orders.sendOffer")}
                backgroundColor={Colors.green}
                textStyle={{ color: Colors.background }}
                textSize="p1"
                className="flex-1 h-[56px]"
                rounded={30}
                loader={isPending}
              />
            )}

            {orderDetails?.actions?.can_cancel && (
              <Pressable
                onPress={() => setShowModal(true)}
                text={t("orders.cancelOrder")}
                backgroundColor={Colors.secondary}
                textStyle={{ color: Colors.background }}
                textSize="p1"
                className="flex-1 h-[56px]"
                rounded={30}
                loader={isPending}
              />
            )}

            {orderDetails?.status === "processing" && (
              <Pressable
                onPress={() =>
                  updateOrderStatus({
                    orderId: orderDetails?.id,
                    data: { status: "shipped" },
                  })
                }
                text={t("orders.deliverOrder")}
                backgroundColor={Colors.secondary}
                textStyle={{ color: Colors.background }}
                textSize="p1"
                className="flex-1 h-[56px]"
                rounded={30}
                loader={isUpdateOrderStatusPending}
              />
            )}

            {orderDetails?.status === "shipped" && (
              <Pressable
                onPress={() => setShowDeliveryModal(true)}
                text={t("orders.finishOrder")}
                backgroundColor={Colors.secondary}
                textStyle={{ color: Colors.background }}
                textSize="p1"
                className="flex-1 h-[56px]"
                rounded={30}
              />
            )}
          </View>
        )}
      </SafeAreaView>
      <CancelOrderModal
        loader={isCancelPending}
        visible={showModal}
        onCancel={() => setShowModal(false)}
        onConfirm={onCancelOffer}
        onChange={setCancelReason}
      />
      <RateOrderModal
        loader={isRatePending}
        visible={showRateModal}
        onCancel={() => setShowRateModal(false)}
        onConfirm={onRateOrder}
        onTextChange={setComment}
        onRateChange={setRate}
      />
      <SendOfferModal
        ref={sendOfferModalRef}
        onConfirm={(data: any) => onSendOffer(data as any)}
        loader={isOfferPending}
      />
      <ConfirmDeliveryModal
        visible={showDeliveryModal}
        otp={deliveryOtp}
        onChange={setDeliveryOtp}
        onConfirm={onConfirmDelivery}
        onCancel={() => {
          setShowDeliveryModal(false);
          setDeliveryOtp("");
        }}
        onResend={onResendDeliveryOtp}
        loader={isUpdateOrderStatusPending}
        resendLoader={isResendOtpPending}
      />
    </>
  );
};

export default OrderDetails;
