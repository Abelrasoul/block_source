import { EditCartIcon, LocationIcon, PinMapIcon } from "@/assets";
import { Card, Container, Input, PaddingView, Pressable, Skeleton, Text } from "@/comman";
import { deleteCartQuantities, selectIsCartExisting } from "@/features/Cart";
import { showToast } from "@/features/toaster";
import {
  useAddressViaCoords,
  useCartDetails,
  usePostOrder,
} from "@/hooks/Queries";
import { useAppDispatch, useAppSelector } from "@/hooks/reduxHooks";
import { useCurrentLocation } from "@/hooks/useCurrentLocation";
import { useIsOnline } from "@/hooks/useIsOnline";
import { useScreenStatusBar } from "@/hooks/useScreenStatusBar";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Image,
  Platform,
  Text as RNText,
  ScrollView,
  TouchableOpacity,
  View,
} from "react-native";
import MapView, { PROVIDER_GOOGLE } from "react-native-maps";
// Orders at or above this value (SAR) are routed to the VIP sales line.
const VIP_THRESHOLD = 20000;
const VIP_WHATSAPP = "966508860113";

const AddressSectionSkeleton = () => (
  <View className="mb-3">
    <Skeleton width={100} height={18} style={{ marginVertical: 8 }} />
    <Skeleton width="100%" height={130} rounded={12} style={{ marginBottom: 8 }} />
    <Card backgroundColor={Colors.white} className="border border-gray h-[56]">
      <View className="flex-row items-center">
        <Skeleton width={24} height={24} rounded={12} style={{ marginEnd: 8 }} />
        <Skeleton width="60%" height={14} />
      </View>
    </Card>
    <Card backgroundColor={Colors.white} className="border border-gray h-[56] mt-5">
      <View className="flex-row items-center justify-between">
        <Skeleton width="50%" height={14} />
      </View>
    </Card>
  </View>
);

const PreOrderProductSkeleton = () => (
  <Card backgroundColor={Colors.white} className="mb-2 border border-gray">
    <View className="flex-row items-center">
      <Skeleton width={100} height={100} rounded={8} style={{ marginEnd: 8 }} />
      <View className="flex-1">
        <Skeleton width="80%" height={14} style={{ marginBottom: 8 }} />
        <Skeleton width="50%" height={12} style={{ marginBottom: 8 }} />
        <Skeleton width="30%" height={12} />
      </View>
    </View>
  </Card>
);

const PreOrder = () => {
  const { id, addressId, addressDesc } = useLocalSearchParams();

  const cartId = Number(id);

  console.log(cartId);
  const isCartExisting = useAppSelector((state) =>
    selectIsCartExisting(state, cartId),
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { data: cart, isPending } = useCartDetails(cartId, isCartExisting);
  const cartDetails = cart?.cart ?? cart;
  //console.log(cartDetails.wallet.balance);
  const { t } = useTranslation();
  const { defaultAddress } = useAppSelector((state) => state.location);
  const [shippingAddress, setShippingAddress] = useState(defaultAddress);
  const [paymentMethod, setPaymentMethod] = useState<string | null>(
    "bank_transfer",
  );
  const [discountCode, setDiscountCode] = useState<string | null>(null);
  const { mutate: postOrder, isPending: isPostOrderPending } = usePostOrder();
  const language = useAppSelector((state) => state.language.current);
  const { user } = useAppSelector((state) => state.auth);
  const dispatch = useAppDispatch();

  // --- VIP tier detection (total cart value) ---
  const cartTotal = useMemo(
    () =>
      (cartDetails?.items ?? []).reduce(
        (sum: number, item: any) =>
          sum +
          (Number(item?.product?.price) || 0) * (Number(item?.quantity) || 0),
        0,
      ),
    [cartDetails],
  );
  const isVip = cartTotal >= VIP_THRESHOLD;

  // Build the required Arabic VIP order summary and open WhatsApp pre-filled.
  const onVipWhatsApp = async () => {
    const items = cartDetails?.items ?? [];
    const lines = [
      `عميلنا العزيز ${user?.name ?? "-"}`,
      `رقم التواصل: ${user?.phone ?? "-"}`,
      "",
      "طلب VIP:",
      ...items.map(
        (item: any) =>
          `${item?.product?.name ?? "-"} - ${item?.product?.dimensions?.label ?? "-"} - ${Number(item?.quantity) || 0}`,
      ),
      "",
      `الإجمالي: ${cartTotal.toLocaleString("en-US")} ريال`,
    ];
    const text = encodeURIComponent(lines.join("\n"));
    const waUrl = `https://wa.me/${VIP_WHATSAPP}?text=${text}`;
    try {
      await Linking.openURL(waUrl);
    } catch {
      dispatch(showToast(t("orders.whatsappOpenFailed")));
    }
  };

  const isOnline = useIsOnline();
  const { location } = useCurrentLocation();
  const { data: addressViaCoords } = useAddressViaCoords(
    location?.latitude,
    location?.longitude,
    language ?? "ar",
  );
  useScreenStatusBar({ style: "dark" });

  useEffect(() => {
    if (addressId && addressDesc) {
      return setShippingAddress({
        id: addressId,
        addressDesc,
      });
    }

    if (defaultAddress) {
      setShippingAddress({
        id: defaultAddress?.id,
        addressDesc: defaultAddress?.full_address,
      });
    } else setShippingAddress(null);
  }, [defaultAddress, addressId, addressDesc]);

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
  // Places the order. If the backend rejects it with a server error while a
  // marketing code is attached, retries once without the code so a bad/unknown
  // code doesn't block checkout entirely.
  const submitOrder = (payload: any, canRetryWithoutCode: boolean) => {
    postOrder(payload, {
      onSuccess: () => {
        dispatch(deleteCartQuantities(Number(id)));
        router.replace(SCREENS_PATHS.APP.ORDERS);
        setIsSubmitting(false);
      },
      onError: (error: any) => {
        if (
          canRetryWithoutCode &&
          payload.marketing_code &&
          error?.response?.status === 500
        ) {
          const { marketing_code, ...rest } = payload;
          dispatch(showToast(t("orders.invalidDiscountCode")));
          submitOrder(rest, false);
          return;
        }
        dispatch(
          showToast(error?.response?.data?.message ?? t("general.error")),
        );
        setIsSubmitting(false);
      },
    });
  };

  const onOrder = () => {
    if (isSubmitting) return; // 🔥 BLOCK DUPLICATES

    setIsSubmitting(true);

    let request: any = {
      provider_id: cart?.provider?.id,
      cart_id: id,
      payment_method: paymentMethod,
      delivery_phone: user?.phone,
      ...(discountCode ? { marketing_code: discountCode } : {}),
    };

    if (addressId || defaultAddress?.id) {
      request = {
        ...request,
        user_address_id: addressId ?? defaultAddress?.id,
      };
    } else {
      request = {
        ...request,
        address: addressViaCoords?.formatted_address,
        latitude: location?.latitude,
        longitude: location?.longitude,
      };
    }

    if (user && user?.name && user?.email) {
      submitOrder(request, true);
    } else {
      setIsSubmitting(false);
      dispatch(showToast(t("general.completeProfileBeforeOrder")));
      router.navigate({
        pathname: SCREENS_PATHS.APP.PROFILE,
        params: {
          screenName: SCREENS_PATHS.APP.PREORDER,
        },
      });
    }
  };


  // ── VIP: full-screen luxury dark-gold experience ────────────────────
  if (isVip) {
    return (
      <View style={{ flex: 1, backgroundColor: "#0D0D0D" }}>
        {/* Fixed gold fade behind the scroll area */}
        <View
          style={{ position: "absolute", top: 0, left: 0, right: 0, zIndex: 0 }}
        >
          <View
            style={{ height: 90, backgroundColor: "rgba(201,168,76,0.14)" }}
          />
          <View
            style={{ height: 50, backgroundColor: "rgba(201,168,76,0.07)" }}
          />
          <View
            style={{ height: 50, backgroundColor: "rgba(201,168,76,0.02)" }}
          />
        </View>

        {/* Scrollable body */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingTop: isOnline ? 128 : 144,
            paddingBottom: 170,
            paddingHorizontal: 24,
          }}
        >
          {/* Crown header */}
          <View style={{ alignItems: "center", marginBottom: 28 }}>
            <RNText style={{ fontSize: 52 }}>👑</RNText>
            <RNText
              style={{
                color: "#C9A84C",
                fontSize: 22,
                fontWeight: "bold",
                marginTop: 10,
                textAlign: "center",
              }}
            >
              عميل VIP مميز
            </RNText>
            <RNText
              style={{
                color: "rgba(255,255,255,0.6)",
                fontSize: 14,
                marginTop: 6,
                textAlign: "center",
              }}
            >
              طلبك في العناية الخاصة
            </RNText>
            <View
              style={{
                height: 1,
                backgroundColor: "rgba(201,168,76,0.4)",
                width: "80%",
                marginTop: 20,
              }}
            />
          </View>

          {/* Products section title */}
          <RNText
            style={{
              color: "#C9A84C",
              fontSize: 15,
              fontWeight: "bold",
              marginBottom: 12,
              textAlign: "right",
            }}
          >
            المنتجات
          </RNText>

          {/* Product cards */}
          {(cartDetails?.items ?? []).map((item: any, i: number) => (
            <TouchableOpacity
              key={i}
              activeOpacity={0.8}
              onPress={() =>
                router.navigate({
                  pathname: SCREENS_PATHS.APP.PRODUCT,
                  params: {
                    id: item?.product?.id,
                    name: item?.product?.name,
                    type: item?.product?.type,
                  },
                })
              }
              style={{
                backgroundColor: "#1A1A1A",
                borderWidth: 1,
                borderColor: "rgba(201,168,76,0.25)",
                borderRadius: 12,
                padding: 12,
                marginBottom: 10,
                flexDirection: "row",
                alignItems: "center",
              }}
            >
              <View
                style={{
                  borderRadius: 8,
                  overflow: "hidden",
                  marginEnd: 12,
                  borderWidth: 1,
                  borderColor: "rgba(201,168,76,0.15)",
                }}
              >
                <Image
                  source={{ uri: item?.product?.image }}
                  style={{ height: 80, width: 80 }}
                />
              </View>
              <View style={{ flex: 1 }}>
                <RNText
                  style={{ color: "#FFFFFF", fontWeight: "bold", fontSize: 14 }}
                >
                  {item?.product?.name?.length > 25
                    ? item?.product?.name.slice(0, 25) + "..."
                    : item?.product?.name}
                </RNText>
                <RNText
                  style={{
                    color: "rgba(255,255,255,0.6)",
                    fontSize: 12,
                    marginTop: 4,
                  }}
                >
                  {`${t("products.size")} ${item?.product?.dimensions?.label}`}
                </RNText>
                <RNText
                  style={{
                    color: "rgba(255,255,255,0.6)",
                    fontSize: 12,
                    marginTop: 2,
                  }}
                >
                  {`${t("orders.quantity")}: ${item?.quantity}`}
                </RNText>
              </View>
            </TouchableOpacity>
          ))}

          {/* Total amount */}
          <View
            style={{
              alignItems: "center",
              marginTop: 28,
              paddingTop: 24,
              borderTopWidth: 1,
              borderTopColor: "rgba(201,168,76,0.2)",
            }}
          >
            <RNText style={{ color: "rgba(255,255,255,0.5)", fontSize: 14 }}>
              إجمالي طلبك
            </RNText>
            <RNText
              style={{
                color: "#C9A84C",
                fontSize: 28,
                fontWeight: "bold",
                marginTop: 6,
              }}
            >
              {cartTotal.toLocaleString("en-US")} ريال
            </RNText>
          </View>
        </ScrollView>

        {/* Fixed VIP bottom bar */}
        <View
          style={{
            backgroundColor: "#0D0D0D",
            borderTopWidth: 1,
            borderTopColor: "rgba(201,168,76,0.2)",
            paddingHorizontal: 24,
            paddingTop: 14,
            paddingBottom: 32,
          }}
        >
          <TouchableOpacity
            onPress={onVipWhatsApp}
            activeOpacity={0.85}
            style={{
              backgroundColor: "#C9A84C",
              borderRadius: 14,
              height: 58,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              gap: 10,
            }}
          >
            <Ionicons name="logo-whatsapp" size={22} color="#FFFFFF" />
            <RNText
              style={{ color: "#FFFFFF", fontWeight: "bold", fontSize: 16 }}
            >
              تواصل مع مختص VIP
            </RNText>
          </TouchableOpacity>
          <RNText
            style={{
              color: "rgba(255,255,255,0.4)",
              fontSize: 12,
              textAlign: "center",
              marginTop: 10,
            }}
          >
            سيتواصل معك مختصنا خلال دقائق
          </RNText>
        </View>
      </View>
    );
  }

  return (
    <>
      <Container className={isOnline ? "mt-32" : "mt-36"}>
        <PaddingView className="flex-1">
          {/* ===== VIP premium banner (orders >= 20,000 SAR) ===== */}
          {isVip && (
            <View
              style={{
                backgroundColor: Colors.vipDark,
                borderRadius: 16,
                borderWidth: 1,
                borderColor: Colors.vipBorder,
                padding: 16,
                marginTop: 8,
                marginBottom: 12,
              }}
            >
              <Text type="h5" style={{ color: Colors.gold }}>
                {t("orders.vipTitle")}
              </Text>
              <Text type="p4" style={{ color: Colors.vipText, marginTop: 6 }}>
                {t("orders.vipSubtitle")}
              </Text>
              <Text type="h5" style={{ color: Colors.goldSoft, marginTop: 10 }}>
                {cartTotal.toLocaleString("en-US")} {t("orders.sar")}
              </Text>
            </View>
          )}

          {isPending ? (
            <AddressSectionSkeleton />
          ) : (
          <View className="mb-3">
            <Text type="h5" className="text-textDarkGray my-2">
              {t("orders.address")}
            </Text>

            {/* Small map preview */}
            {(shippingAddress?.location?.latitude ?? location?.latitude) && (
              <View
                style={{
                  width: "100%",
                  height: 130,
                  borderRadius: 12,
                  overflow: "hidden",
                  marginBottom: 8,
                  borderWidth: 1,
                  borderColor: Colors.gray,
                }}
              >
                <MapView
                  style={{ flex: 1 }}
                  provider={
                    Platform.OS === "android" ? PROVIDER_GOOGLE : undefined
                  }
                  scrollEnabled={false}
                  zoomEnabled={false}
                  rotateEnabled={false}
                  pitchEnabled={false}
                  region={{
                    latitude:
                      shippingAddress?.location?.latitude ??
                      location?.latitude ??
                      24.7136,
                    longitude:
                      shippingAddress?.location?.longitude ??
                      location?.longitude ??
                      46.6753,
                    latitudeDelta: 0.005,
                    longitudeDelta: 0.005,
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    marginTop: -20,
                    marginLeft: -12,
                  }}
                >
                  <PinMapIcon />
                </View>
              </View>
            )}
            <Card
              backgroundColor={Colors.white}
              className="border border-gray h-[56]"
              onPress={goToMyAddress}
            >
              <View className="flex-row items-center">
                <LocationIcon />
                <Text type="p2" className="flex-1 mx-2 text-secondary">
                  {shippingAddress
                    ? shippingAddress?.addressDesc
                    : addressViaCoords?.formatted_address}
                </Text>
                <EditCartIcon />
              </View>
            </Card>
            <Card
              backgroundColor={Colors.white}
              className="border border-gray h-[56] mt-5"
              onPress={goToMyAddress}
            >
              <View className="flex-row items-center justify-between">
                <Text type="h5" className="text-textDarkGray ">
                  {t("orders.changeOrderLocation")}
                </Text>

                <EditCartIcon />
              </View>
            </Card>
          </View>
          )}

          {/* <Text type="h5" className="text-textDarkGray my-2">
            {t("orders.payMethods")}
          </Text> */}
          {/* <Radio
              label={t('orders.bankTransfer')}
              checked={paymentMethod === "bank_transfer"}
              onChange={() => setPaymentMethod("bank_transfer")}
            /> */}

          {/* <Radio
            label={`${t("orders.walletPayment")} (${cartDetails?.wallet?.formatted})`}
            checked={paymentMethod === "wallet"}
            onChange={() => setPaymentMethod("wallet")}
            disabled={!cartDetails?.wallet?.balance}
          /> */}

          <View className="mb-3 h-[85]">
            <Text type="h5" className="text-textDarkGray my-2">
              {t("orders.discountCode")}
            </Text>
            <Input
              icon={
                <MaterialIcons
                  name="discount"
                  size={24}
                  color={Colors.lightTextGray}
                />
              }
              value={discountCode ?? ""}
              onChangeText={(text) => setDiscountCode(text || null)}
              placeholder={t("orders.discountCodePlaceholder")}
              placeholderTextColor={Colors.lightTextGray}
            />
          </View>

          <View className="mb-3">
            <Text type="h5" className="text-textDarkGray my-2">
              {t("orders.products")}
            </Text>
            {isPending ? (
              <>
                <PreOrderProductSkeleton />
                <PreOrderProductSkeleton />
                <PreOrderProductSkeleton />
              </>
            ) : (
              cartDetails &&
              cartDetails?.items?.map((item: any, i: number) => (
                <Card
                  backgroundColor={Colors.white}
                  key={i}
                  className="mb-2 border border-gray"
                  onPress={() =>
                    router.navigate({
                      pathname: SCREENS_PATHS.APP.PRODUCT,
                      params: {
                        id: item?.product?.id,
                        name: item?.product?.name,
                        type: item?.product?.type,
                      },
                    })
                  }
                >
                  <View className="flex-row items-center">
                    <View className="me-2 border border-gray rounded-md overflow-hidden">
                      <Image
                        source={{ uri: item?.product?.image }}
                        className="h-[100] w-[100]"
                      />
                    </View>
                    <View className="flex-1">
                      <Text type="p2" className="w-full text-mainTextColor">
                        {item?.product?.name?.length > 25
                          ? item?.product?.name.slice(0, 25) + "..."
                          : item?.product?.name}
                      </Text>
                      <Text
                        type="p4"
                        className="w-full text-lightTextGray my-1"
                      >
                        {`${t("products.size")} ${item?.product?.dimensions?.label}`}
                      </Text>
                      <Text type="p3">
                        {t("orders.quantity")}: {item?.quantity}
                      </Text>
                    </View>
                  </View>
                </Card>
              ))
            )}
          </View>
        </PaddingView>
      </Container>
      {isVip ? (
        // ===== VIP: bypass the payment gateway, go straight to WhatsApp =====
        <View
          style={{ backgroundColor: Colors.vipDark }}
          className="w-full px-6 pt-3 pb-5 shadow-md"
        >
          <View className="flex-row items-center justify-center mb-2 gap-1">
            <Ionicons name="star" size={14} color={Colors.gold} />
            <Text
              type="p4"
              style={{
                color: Colors.gold,
                fontWeight: "700",
                letterSpacing: 2,
              }}
            >
              VIP
            </Text>
            <Ionicons name="star" size={14} color={Colors.gold} />
          </View>
          <Pressable
            text={t("orders.completeViaWhatsapp")}
            backgroundColor={Colors.gold}
            onPress={onVipWhatsApp}
            icon={
              <Ionicons name="logo-whatsapp" size={20} color={Colors.vipDark} />
            }
            textStyle={{ color: Colors.vipDark, fontWeight: "700" }}
            textSize="p1"
            rounded={100}
            className="h-[56px]"
          />
        </View>
      ) : (
        <View className="bg-background w-full h-[125] px-6 py-4 shadow-md">
          <Card
            style={{ paddingHorizontal: 15 }}
            backgroundColor={Colors.secondary}
            rounded={100}
          >
            <Pressable
              text={t("orders.orderNow")}
              backgroundColor={Colors.secondary}
              onPress={onOrder}
              disabled={isSubmitting || isPostOrderPending}
              textStyle={{ color: Colors.white }}
              textSize="p1"
              loader={isPostOrderPending}
            />
          </Card>
        </View>
      )}
    </>
  );
};

export default PreOrder;
