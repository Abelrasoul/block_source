import { Card, Container, PaddingView, Text } from "@/comman";
import { useAdminInvoiceUpload } from "@/hooks/Queries/Admin/useAdminInvoiceUpload";
import { useAdminOrderDetails } from "@/hooks/Queries/Admin/useAdminOrders";
import Colors from "@/themes/colors";
import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import * as ImagePicker from "expo-image-picker";
import * as Linking from "expo-linking";
import { useLocalSearchParams } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Image,
  TouchableOpacity,
  View,
} from "react-native";

type FileAsset = {
  uri: string;
  mimeType: string;
  name?: string;
  isPdf: boolean;
};

const SARIcon = () => (
  <Text type="p4" className="text-lightTextGray">
    ر.س
  </Text>
);

const formatDate = (iso?: string): string => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("ar-SA", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
};

const AdminOrderDetailsScreen = () => {
  const { orderId } = useLocalSearchParams<{ orderId: string }>();
  const id = Number(orderId);

  const { data: order, isLoading } = useAdminOrderDetails(id);
  const { mutate: uploadDocument, isPending: isUploading } = useAdminInvoiceUpload();

  const [fileAsset, setFileAsset] = useState<FileAsset | null>(null);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      quality: 0.9,
      allowsEditing: false,
    });
    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setFileAsset({
        uri: asset.uri,
        mimeType: asset.mimeType ?? "image/jpeg",
        name: asset.fileName ?? "document.jpg",
        isPdf: false,
      });
    }
  };

  const pickPdf = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: "application/pdf",
      copyToCacheDirectory: true,
    });
    if (!result.canceled && result.assets?.[0]) {
      const asset = result.assets[0];
      setFileAsset({
        uri: asset.uri,
        mimeType: "application/pdf",
        name: asset.name ?? "document.pdf",
        isPdf: true,
      });
    }
  };

  const onSubmit = () => {
    if (!fileAsset) return;
    uploadDocument(
      {
        orderId: id,
        imageUri: fileAsset.uri,
        mimeType: fileAsset.mimeType,
        fileName: fileAsset.name,
      },
      {
        onSuccess: (data) => {
          setUploadedUrl(data?.data?.document_url ?? null);
          setFileAsset(null);
        },
      },
    );
  };

  const currentDocUrl = uploadedUrl ?? order?.admin_document_url ?? null;

  if (isLoading) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" color={Colors.secondary} />
      </View>
    );
  }

  if (!order) {
    return (
      <View className="flex-1 items-center justify-center">
        <Text type="p2" className="text-lightTextGray">
          تعذّر تحميل تفاصيل الطلب
        </Text>
      </View>
    );
  }

  return (
    <Container>
      <PaddingView className="pt-4 pb-10">
        {/* Order Info */}
        <Text type="h5" className="text-textDarkGray my-2">
          تفاصيل الطلب
        </Text>
        <Card
          backgroundColor={Colors.white}
          className="border border-gray mb-4"
          style={{ padding: 0, overflow: "hidden" }}
        >
          <View className="flex-row px-3 py-2 border-b border-gray">
            <Text type="p2" className="flex-1 text-mainTextColor">
              رقم الطلب
            </Text>
            <Text type="p2" className="text-textDarkGray">
              #{order.order_number ?? order.id}
            </Text>
          </View>
          <View className="flex-row px-3 py-2 border-b border-gray">
            <Text type="p2" className="flex-1 text-mainTextColor">
              العميل
            </Text>
            <Text type="p2" className="text-textDarkGray">
              {order.user?.name ?? "-"}
            </Text>
          </View>
          <View className="flex-row px-3 py-2 border-b border-gray">
            <Text type="p2" className="flex-1 text-mainTextColor">
              المورد
            </Text>
            <Text type="p2" className="text-textDarkGray">
              {order.provider?.name ?? "-"}
            </Text>
          </View>
          <View className="flex-row px-3 py-2 border-b border-gray">
            <Text type="p2" className="flex-1 text-mainTextColor">
              تاريخ التسليم
            </Text>
            <Text type="p2" className="text-textDarkGray">
              {formatDate(order.delivered_at)}
            </Text>
          </View>
          {order.subtotal != null && (
            <View className="flex-row px-3 py-2 border-b border-gray">
              <Text type="p2" className="flex-1 text-mainTextColor">
                المجموع الفرعي
              </Text>
              <Text type="p2" className="text-textDarkGray me-1">
                {order.subtotal}
              </Text>
              <SARIcon />
            </View>
          )}
          {order.tax != null && (
            <View className="flex-row px-3 py-2 border-b border-gray">
              <Text type="p2" className="flex-1 text-mainTextColor">
                الضريبة
              </Text>
              <Text type="p2" className="text-textDarkGray me-1">
                {order.tax}
              </Text>
              <SARIcon />
            </View>
          )}
          <View className="bg-totalBG flex-row px-3 pt-3 pb-2">
            <Text type="h5" className="flex-1">
              الإجمالي :
            </Text>
            <Text type="p1" className="me-1">
              {order.total}
            </Text>
            <SARIcon />
          </View>
        </Card>

        {/* Existing document */}
        {currentDocUrl && !fileAsset && (
          <View className="mb-4">
            <Text type="h5" className="text-textDarkGray my-2">
              المستند المرفوع
            </Text>
            <Card
              backgroundColor={Colors.white}
              className="border border-gray"
              style={{ padding: 16 }}
            >
              <View className="flex-row items-center gap-3 bg-screenBG rounded-xl p-3 border border-gray mb-3">
                <Ionicons name="document-text" size={36} color={Colors.secondary} />
                <View className="flex-1">
                  <Text type="p3" className="text-mainTextColor">
                    مستند موجود
                  </Text>
                  <Text type="p5" className="text-lightTextGray">
                    اضغط للعرض
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={() => Linking.openURL(currentDocUrl)}
                  className="bg-secondary rounded-xl px-3 py-2"
                >
                  <Text type="p4" className="text-white">
                    عرض
                  </Text>
                </TouchableOpacity>
              </View>
              <Text type="p4" className="text-lightTextGray text-center">
                يمكنك رفع مستند جديد ليحل محل الحالي
              </Text>
            </Card>
          </View>
        )}

        {/* Upload Section */}
        <Text type="h5" className="text-textDarkGray my-2">
          رفع مستند للطلب
        </Text>
        <Card
          backgroundColor={Colors.white}
          className="border border-gray"
          style={{ padding: 16 }}
        >
          {fileAsset ? (
            <View className="gap-3">
              {fileAsset.isPdf ? (
                <View className="flex-row items-center gap-3 bg-screenBG rounded-xl p-4 border border-gray">
                  <Ionicons name="document-text" size={40} color={Colors.secondary} />
                  <View className="flex-1">
                    <Text type="p3" className="text-mainTextColor" numberOfLines={1}>
                      {fileAsset.name ?? "document.pdf"}
                    </Text>
                    <Text type="p5" className="text-lightTextGray">PDF</Text>
                  </View>
                </View>
              ) : (
                <Image
                  source={{ uri: fileAsset.uri }}
                  className="w-full h-[160] rounded-xl"
                  resizeMode="cover"
                />
              )}

              <View className="flex-row gap-3 w-full">
                <TouchableOpacity
                  onPress={() => setFileAsset(null)}
                  className="flex-1 h-11 rounded-xl border border-gray items-center justify-center bg-white"
                >
                  <Text type="p3" className="text-lightTextGray">
                    تغيير الملف
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={onSubmit}
                  disabled={isUploading}
                  className="flex-1 h-11 rounded-xl items-center justify-center"
                  style={{ backgroundColor: Colors.secondary }}
                >
                  <Text type="p3" className="text-white">
                    {isUploading ? "جارٍ الرفع..." : "رفع المستند"}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <View className="gap-3">
              <TouchableOpacity
                onPress={pickImage}
                className="flex-row items-center justify-center gap-2 border border-gray rounded-xl py-4 bg-screenBG"
              >
                <Ionicons name="image-outline" size={22} color={Colors.secondary} />
                <Text type="p3" className="text-secondary">
                  اختر صورة (JPG / PNG)
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={pickPdf}
                className="flex-row items-center justify-center gap-2 border border-gray rounded-xl py-4 bg-screenBG"
              >
                <Ionicons name="document-text-outline" size={22} color={Colors.secondary} />
                <Text type="p3" className="text-secondary">
                  اختر ملف PDF
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </Card>
      </PaddingView>
    </Container>
  );
};

export default AdminOrderDetailsScreen;
