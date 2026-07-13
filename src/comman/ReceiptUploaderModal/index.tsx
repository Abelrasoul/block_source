import { selectIsCartExisting } from "@/features/Cart";
import {
  useAddressViaCoords,
  useCartDetails,
  usePostAcceptOffer,
  usePostOrder,
  useWalletData,
} from "@/hooks/Queries";
import { queryClient } from "@/hooks/Queries/queryClient";
import { useAppDispatch, useAppSelector } from "@/hooks/reduxHooks";
import { useCurrentLocation } from "@/hooks/useCurrentLocation";
import Colors from "@/themes/colors";
import { MaterialIcons } from "@expo/vector-icons";
import AntDesign from "@expo/vector-icons/AntDesign";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BlurView } from "expo-blur";
import * as Clipboard from "expo-clipboard";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import { forwardRef, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  Alert,
  Image,
  Linking,
  Modal,
  TouchableOpacity,
  View,
} from "react-native";
import AppBottomSheetModal, { AppBottomSheetRef } from "../AppBottomSheetModal";
import Pressable from "../Pressable";
import Radio from "../Radio";
import Text from "../Text";

export type ConfirmModalProps = {
  onConfirm: () => void;
  orderId: number;
  offerId: number;
  cartId: number; // ✅ ADD THIS
  loader?: boolean;
};

type SelectedFile = {
  uri: string;
  name: string;
  type: string;
  size?: number;
};

const ReceiptUploaderModal = forwardRef<AppBottomSheetRef, ConfirmModalProps>(
  ({ onConfirm, orderId, offerId, cartId }, ref) => {
    const isCartExisting = useAppSelector((state) =>
      selectIsCartExisting(state, cartId),
    );
    const { wallet } = useWalletData();
    const { defaultAddress } = useAppSelector((state) => state.location);
    const { data: cart, isPending } = useCartDetails(cartId, isCartExisting);
    const cartDetails = cart?.cart ?? cart;

    const { user, token } = useAppSelector((state) => state.auth);

    const { t } = useTranslation();
    const dispatch = useAppDispatch();

    const language = useAppSelector((state) => state.language.current);
    const { location } = useCurrentLocation();
    const { data: addressViaCoords } = useAddressViaCoords(
      location?.latitude,
      location?.longitude,
      language ?? "ar",
    );

    const [selectedFile, setSelectedFile] = useState<SelectedFile | null>(null);
    const [paymentMethod, setPaymentMethod] = useState<string>("visa");
    const [discountCode, setDiscountCode] = useState<string | null>(null);
    const [showBankModal, setShowBankModal] = useState(false);

    const { mutate: acceptOffer, isPending: isAcceptPending } =
      usePostAcceptOffer(orderId, offerId);
    const { mutate: postOrder, isPending: isPostOrderPending } = usePostOrder();
    const walletBalance = wallet?.balance ?? 0;
    const walletFormatted = wallet?.formatted ?? `${walletBalance} SAR`;

    const pickImage = async () => {
      try {
        const { status } =
          await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (status !== "granted") {
          Alert.alert(
            t("orders.permissionRequired"),
            t("orders.permissionRequiredDescription"),
          );
          return;
        }
        const result = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ImagePicker.MediaTypeOptions.Images,
          allowsEditing: true,
          quality: 0.8,
        });
        if (!result.canceled && result.assets?.[0]) {
          const asset = result.assets[0];
          setSelectedFile({
            uri: asset.uri,
            name: asset.fileName || `receipt_${Date.now()}.jpg`,
            type: "image/jpeg",
            size: asset.fileSize,
          });
        }
      } catch (error) {
        console.error("Error picking image:", error);
        Alert.alert(t("orders.error"), t("orders.errorPickingFile"));
      }
    };

    const pickDocument = async () => {
      try {
        const result = await DocumentPicker.getDocumentAsync({
          type: ["application/pdf", "image/*"],
          copyToCacheDirectory: true,
        });
        if (!result.canceled && result.assets?.[0]) {
          const asset = result.assets[0];
          setSelectedFile({
            uri: asset.uri,
            name: asset.name,
            type: asset.mimeType || "application/pdf",
            size: asset.size,
          });
        }
      } catch (error) {
        console.error("Error picking document:", error);
        Alert.alert(t("orders.error"), t("orders.errorPickingFile"));
      }
    };

    const showFilePicker = () => {
      Alert.alert(
        t("orders.selectFileType"),
        t("orders.selectFileTypeDescription"),
        [
          { text: t("orders.chooseImage"), onPress: pickImage },
          { text: t("orders.choosePDF"), onPress: pickDocument },
          { text: t("general.cancel"), style: "cancel" },
        ],
      );
    };

    const removeFile = () => setSelectedFile(null);
    const handleUpload = async () => {
      if (
        paymentMethod === "visa" ||
        paymentMethod === "tamaraInstallments" ||
        paymentMethod === "tabbyInstallments"
      ) {
        try {
          // Auth token comes from the redux session (single source of truth).
          // The old AsyncStorage "token" key was never written for provider
          // sessions, which broke payment auth for them.
          const res = await fetch("https://block-ksa.com/api/payments/create", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({
              order_id: orderId,
              offer_id: offerId,
              payment_method: paymentMethod,
              platform: "mobile",
            }),
          });

          const data = await res.json();

          const paymentUrl = data.payment_url || data.checkout_url;
          if (paymentUrl) {
            // 🔥 SAVE REFERENCE LOCALLY
            const paymentReference =
              data.reference || data.order_id || data.checkout_id;
            if (paymentReference) {
              await AsyncStorage.setItem(
                "last_payment_reference",
                String(paymentReference),
              );
            }
            // 🔥 OPEN PAYMENT PAGE
            await Linking.openURL(paymentUrl);

            // 🔥 OPTIONAL:
            // later we will verify automatically
          } else {
            Alert.alert("Payment Error", "Unable to create payment");
          }
        } catch (error) {
          Alert.alert("Error", "Payment failed");
        }

        return;
      }
      try {
        // 🔴 1. Wallet payment (NO FILE REQUIRED)
        if (paymentMethod === "wallet") {
          const formData = new FormData();
          formData.append("payment_method", "wallet");

          acceptOffer(formData, {
            onSuccess: () => {
              queryClient.invalidateQueries({ queryKey: ["wallet"] });
              onConfirm();
            },
          });

          return;
        }

        // 🔵 2. Bank transfer (REQUIRES FILE)
        if (
          paymentMethod !== "wallet" &&
          paymentMethod !== "visa" &&
          !selectedFile
        ) {
          Alert.alert(t("orders.error"), t("orders.pleaseSelectFile"));
          return;
        }

        const formData = new FormData();
        formData.append("receipt", {
          uri: selectedFile.uri,
          name: selectedFile.name,
          type: selectedFile.type,
        } as any);

        formData.append("payment_method", paymentMethod);

        acceptOffer(formData, {
          onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["wallet"] });
            setSelectedFile(null);
            onConfirm();
          },
          onError: (error) => {
            console.error("Upload failed:", error);
            Alert.alert(t("orders.error"), t("orders.uploadFailed"));
          },
        });
      } catch (error) {
        console.error("Unexpected error:", error);
        Alert.alert(t("orders.error"), t("orders.somethingWentWrong"));
      }
    };

    const formatFileSize = (bytes?: number) => {
      if (!bytes) return "";
      const kb = bytes / 1024;
      return kb < 1024 ? `${kb.toFixed(1)} KB` : `${(kb / 1024).toFixed(1)} MB`;
    };

    const isImage = selectedFile?.type.startsWith("image/");

    // -----------------------
    // Place order function
    // -----------------------

    return (
      <AppBottomSheetModal ref={ref} snapPoints={["79%"]}>
        <BlurView
          intensity={10}
          style={{ backgroundColor: Colors.transparentWhite }}
          tint="extraLight"
          className="w-full border-t border-t-gray rounded-t-2xl px-5 pt-6 pb-12 overflow-hidden"
        >
          {/* Payment Methods */}
          <View className="mb-3 h-auto gap-2">
            <Text type="h5" className="text-textDarkGray my-2">
              {t("orders.payMethods")}
            </Text>

            <Radio
              label={t("orders.visa")}
              checked={paymentMethod === "visa"}
              onChange={() => setPaymentMethod("visa")}
              icon={require("@/assets/images/n.webp")}
              iconStyle={{
                width: 150,
                height: 50,
              }}
            />
            <Radio
              label={t("orders.bankTransfer")}
              checked={paymentMethod === "bank_transfer"}
              onChange={() => {
                setPaymentMethod("bank_transfer");
                setShowBankModal(true);
              }}
              icon={require("@/assets/images/banktransfer.png")}
              iconStyle={{
                width: 50,
                height: 50,
              }}
            />

            <Radio
              label={t("orders.tabbyPayment")}
              checked={paymentMethod === "tabbyInstallments"}
              onChange={() => setPaymentMethod("tabbyInstallments")}
              icon={require("@/assets/images/tabby.png")}
              iconStyle={{
                width: 50,
                height: 50,
              }}
            />

            <Radio
              label={t("orders.tamaraPayment")}
              checked={paymentMethod === "tamaraInstallments"}
              onChange={() => setPaymentMethod("tamaraInstallments")}
              icon={require("@/assets/images/tamara.png")}
              iconStyle={{
                width: 50,
                height: 50,
              }}
            />

            <Radio
              label={`${t("orders.walletPayment")} (${walletFormatted})`} // Make sure this variable is used
              checked={paymentMethod === "wallet"}
              onChange={() => setPaymentMethod("wallet")}
              disabled={walletBalance <= 0}
              icon={require("@/assets/images/wallet.png")}
              iconStyle={{
                width: 50,
                height: 50,
              }}
            />
          </View>

          {/* ---------------- BANK TRANSFER ---------------- */}
          {paymentMethod === "bank_transfer" && (
            <>
              <Text type="p2" className="text-lightTextGray text-center">
                {t("orders.uploadReceiptDescription")}
              </Text>

              <TouchableOpacity
                onPress={showFilePicker}
                className="border border-lightGray rounded-2xl p-4 w-full min-h-[100] items-center justify-center my-4"
              >
                {selectedFile ? (
                  <View className="w-full items-center">
                    {isImage && (
                      <Image
                        source={{ uri: selectedFile.uri }}
                        className="w-20 h-20 rounded-lg mb-2"
                        resizeMode="cover"
                      />
                    )}

                    <Text
                      type="p2"
                      className="text-dark font-medium text-center"
                      numberOfLines={1}
                    >
                      {selectedFile.name}
                    </Text>

                    <TouchableOpacity onPress={removeFile} className="mt-2">
                      <Text type="p3" className="text-red-500">
                        {t("general.remove")}
                      </Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <>
                    <AntDesign
                      name="cloud-upload"
                      size={24}
                      color={Colors.lightTextGray}
                    />

                    <Text type="p2" className="text-lightTextGray mt-1">
                      {t("orders.browse")}
                    </Text>
                  </>
                )}
              </TouchableOpacity>

              <Pressable
                onPress={handleUpload}
                disabled={!selectedFile}
                style={{
                  backgroundColor: Colors.secondary,
                  height: 56,
                  borderRadius: 10,
                  justifyContent: "center",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <Text style={{ color: Colors.white, fontWeight: "bold" }}>
                  {t("orders.browse")}
                </Text>
              </Pressable>
            </>
          )}

          {/* ---------------- VISA ---------------- */}
          {(paymentMethod === "visa" ||
            paymentMethod === "tamaraInstallments") && (
            <Pressable
              onPress={handleUpload}
              style={{
                backgroundColor: Colors.secondary,
                height: 56,
                borderRadius: 10,
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 16,
                marginTop: 20,
              }}
            >
              <Text style={{ color: Colors.white, fontWeight: "bold" }}>
                {t("orders.pay")}
              </Text>
            </Pressable>
          )}

          {/* ---------------- WALLET ---------------- */}
          {paymentMethod === "wallet" && (
            <Pressable
              onPress={handleUpload}
              style={{
                backgroundColor: Colors.secondary,
                height: 56,
                borderRadius: 10,
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 16,
                marginTop: 20,
              }}
            >
              <Text style={{ color: Colors.white, fontWeight: "bold" }}>
                {t("orders.payWithWallet")}
              </Text>
            </Pressable>
          )}

          {/* Bank Transfer Modal (unchanged) */}
          <Modal
            visible={showBankModal}
            transparent
            animationType="slide"
            onRequestClose={() => setShowBankModal(false)}
          >
            <View className="flex-1 bg-black/50 justify-center items-center">
              <View className="bg-white w-[90%] rounded-2xl p-6">
                <Text type="h4" className="mb-4 text-center">
                  {t("orders.bankTransfer")}
                </Text>
                <View className="items-center mb-4">
                  <Image
                    source={{
                      uri: "https://similarpng.com/_next/image?url=https%3A%2F%2Fimage.similarpng.com%2Ffile%2Fsimilarpng%2Fvery-thumbnail%2F2021%2F06%2FQr-code-template-to-scan-by-smart-phone-in-flat-design-on-transparent-background-PNG.png&w=1920&q=75",
                    }}
                    style={{ width: 200, height: 200 }}
                    resizeMode="contain"
                  />
                </View>
                <Pressable
                  onPress={async () => {
                    await Clipboard.setStringAsync(
                      "SA28 8000 0470 6080 1980 8261",
                    );
                    Alert.alert(t("general.copied"));
                  }}
                  className="bg-gray-100 rounded-lg p-3 flex-row justify-center items-center"
                >
                  <Text className="text-lg font-bold text-center mr-2">
                    SA28 8000 0470 6080 1980 8261
                  </Text>
                  <MaterialIcons name="content-copy" size={20} color="gray" />
                </Pressable>
                <Pressable
                  onPress={() => setShowBankModal(false)}
                  className="mt-6 bg-primary rounded-xl p-3"
                >
                  <Text className="text-grey text-center font-bold">
                    {t("general.done")}
                  </Text>
                </Pressable>
              </View>
            </View>
          </Modal>
        </BlurView>
      </AppBottomSheetModal>
    );
  },
);

ReceiptUploaderModal.displayName = "ReceiptUploaderModal";

export default ReceiptUploaderModal;
