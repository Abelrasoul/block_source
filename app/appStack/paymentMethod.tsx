import { Card, Container, PaddingView, Pressable, Radio, ReceiptUploaderModal, Text } from '@/comman';
import { AppBottomSheetRef } from '@/comman/AppBottomSheetModal';
import { OrderStatusBar } from '@/components/orderComponents';
import { deleteCartQuantities, selectIsCartExisting } from '@/features/Cart';
import { showToast } from '@/features/toaster';
import { useAddressViaCoords, useCartDetails, usePostAcceptOffer, usePostOrder } from '@/hooks/Queries';
import { useAppDispatch, useAppSelector } from '@/hooks/reduxHooks';
import { useCurrentLocation } from '@/hooks/useCurrentLocation';
import { useIsOnline } from '@/hooks/useIsOnline';
import { useScreenStatusBar } from '@/hooks/useScreenStatusBar';
import Colors from '@/themes/colors';
import { SCREENS_PATHS } from '@/utils/screensPaths';
import * as Clipboard from "expo-clipboard";
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Alert, Image, Modal, View } from 'react-native';
const PaymentMethod = ({ orderDetails }: { orderDetails: any }) => {
  const { orderId, id: cartIdParam, addressId, addressDesc } = useLocalSearchParams();
  const cartId = Number(cartIdParam);

  const dispatch = useAppDispatch();
  const { t } = useTranslation();
  const { user } = useAppSelector(state => state.auth);
  const { defaultAddress } = useAppSelector(state => state.location);
  const isOnline = useIsOnline();
  const { location } = useCurrentLocation();
    const [selectedOffer, setSelectedOffer] = useState<any>(null);
const { mutate: acceptOffer, isPending: isAcceptPending } = usePostAcceptOffer(orderDetails?.id, selectedOffer);
  const isCartExisting = useAppSelector(state => selectIsCartExisting(state, cartId));
  const { data: cart } = useCartDetails(cartId, isCartExisting);
  const cartDetails = cart?.cart ?? cart;

  const { mutate: postOrder } = usePostOrder();

  const [shippingAddress, setShippingAddress] = useState<any>(defaultAddress ?? null);
  const [paymentMethod, setPaymentMethod] = useState<string>("bank_transfer");
  const [discountCode, setDiscountCode] = useState<string | null>(null);

  const [showBankModal, setShowBankModal] = useState(false);

  const receiptUploaderModalRef = useRef<AppBottomSheetRef>(null);

  const { data: addressViaCoords } = useAddressViaCoords(
    location?.latitude,
    location?.longitude,
    useAppSelector(state => state.language.current ?? 'ar')
  );

  useScreenStatusBar({ style: 'dark' });

  // Setup shipping address
  useEffect(() => {
    if (addressId && addressDesc) setShippingAddress({ id: addressId, addressDesc });
    else if (defaultAddress) setShippingAddress({ id: defaultAddress.id, addressDesc: defaultAddress.full_address });
    else setShippingAddress(null);
  }, [addressId, addressDesc, defaultAddress]);

  // --- OPEN RECEIPT UPLOADER ---
 const openReceiptUploaderModal = (offerId: number) => {
    setSelectedOffer(offerId);
    if (orderDetails?.payment?.method === 'bank_transfer') {
      receiptUploaderModalRef.current?.present();
    } else {
      acceptOffer({ payment_method: orderDetails?.payment?.method })
    }
  }


  const onAcceptOffer = (params?: { payment_method?: string }) => {
    // Post-order acceptance logic can be added here if needed
    setSelectedOffer(null);
    receiptUploaderModalRef.current?.close();
  };

  const onOrder = () => {
    if (!user?.name || !user?.email) {
      dispatch(showToast(t("general.completeProfileBeforeOrder")));
      router.navigate({ pathname: SCREENS_PATHS.APP.PROFILE, params: { screenName: SCREENS_PATHS.APP.PREORDER } });
      return;
    }

    const request: any = {
      provider_id: cart?.provider?.id,
      cart_id: cartId,
      payment_method: paymentMethod,
      delivery_phone: user.phone,
      marketing_code: discountCode,
    };

    if (addressId || defaultAddress?.id) {
      request.user_address_id = addressId ?? defaultAddress?.id;
    } else {
      request.address = addressViaCoords?.formatted_address;
      request.latitude = location?.latitude;
      request.longitude = location?.longitude;
    }

    postOrder(request, {
      onSuccess: () => {
        dispatch(deleteCartQuantities(cartId));
        router.replace(SCREENS_PATHS.APP.ORDERS);
      },
    });
  };

  return (
    <>
      <Container className={isOnline ? "mt-32" : "mt-36"}>
        <PaddingView className="flex-1">
          <OrderStatusBar orderDetails={orderDetails} />
          <View className="mb-3 h-auto gap-2">
            <Text type="h5" className="text-textDarkGray my-2">{t("orders.payMethods")}</Text>

            <Radio
              label={t("orders.bankTransfer")}
              checked={paymentMethod === "bank_transfer"}
              onChange={() => { setPaymentMethod("bank_transfer"); setShowBankModal(true); }}
            />
            <Radio
              label={t("orders.tabbyPayment")}
              checked={paymentMethod === "tabbyInstallments"}
              onChange={() => setPaymentMethod("tabbyInstallments")}
            />
            <Radio
              label={t("orders.tamaraPayment")}
              checked={paymentMethod === "tamaraInstallments"}
              onChange={() => setPaymentMethod("tamaraInstallments")}
            />
            <Radio
              label={`${t("orders.walletPayment")} (${cartDetails?.wallet?.formatted})`}
              checked={paymentMethod === "wallet"}
              onChange={() => setPaymentMethod("wallet")}
              disabled={!cartDetails?.wallet?.balance}
            />
          </View>
        </PaddingView>
      </Container>

      {/* Upload Receipt Button */}
      <View className="bg-background w-full h-[125] px-6 py-4 shadow-md">
        <Card style={{ paddingHorizontal: 15 }} backgroundColor={Colors.secondary} rounded={100}>
          <Pressable
            text={t("orders.uploadReceipt")}
            backgroundColor={Colors.secondary}
              onPress={() => openReceiptUploaderModal(selectedOffer?.offer?.id)}
            textStyle={{ color: Colors.white }}
            textSize="p1"
          />
        </Card>
      </View>

      {/* Bank Transfer Modal */}
      <Modal visible={showBankModal} transparent animationType="slide" onRequestClose={() => setShowBankModal(false)}>
        <View className="flex-1 bg-black/50 justify-center items-center">
          <View className="bg-white w-[90%] rounded-2xl p-6">
            <Text type="h4" className="mb-4 text-center">{t("orders.bankTransfer")}</Text>
            <View className="items-center mb-4">
              <Image
                source={{ uri: "https://similarpng.com/_next/image?url=https%3A%2F%2Fimage.similarpng.com%2Ffile%2Fsimilarpng%2Fvery-thumbnail%2F2021%2F06%2FQr-code-template-to-scan-by-smart-phone-in-flat-design-on-transparent-background-PNG.png&w=1920&q=75" }}
                style={{ width: 200, height: 200 }}
                resizeMode="contain"
              />
            </View>
            <Pressable
              onPress={async () => { await Clipboard.setStringAsync("1234 5678 9012"); Alert.alert(t("common.copied")); }}
              className="bg-gray-100 rounded-lg p-3"
            >
              <Text className="text-lg font-bold text-center">123006000009989988</Text>
              <Text className="text-xs text-center text-gray-500 mt-1">{"Copy"}</Text>
            </Pressable>
            <Pressable onPress={() => setShowBankModal(false)} className="mt-6 bg-primary rounded-xl p-3">
              <Text className="text-white text-center font-bold">{t("common.close")}</Text>
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Receipt Uploader Modal */}
     <ReceiptUploaderModal
  ref={receiptUploaderModalRef}
  onConfirm={onAcceptOffer}
  orderId={Number(orderId)}
  offerId={selectedOffer!} // <- required, don't fallback to 0
/>
    </>
  );
};

export default PaymentMethod;
