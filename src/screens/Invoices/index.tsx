import {
  Card,
  Container,
  ImageWithLoader,
  PaddingView,
  Pressable,
  Skeleton,
  Text,
} from "@/comman";
import { useInvoices } from "@/hooks/Queries/useInvoices";
import { useScreenStatusBar } from "@/hooks/useScreenStatusBar";
import Colors from "@/themes/colors";
import { FontAwesome5, Ionicons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { Alert, Linking, View } from "react-native";

const InvoiceCardSkeleton = () => (
  <Card backgroundColor={Colors.white} className="mb-3 border border-gray">
    <View className="flex-row items-center">
      <Skeleton width={64} height={64} rounded={8} style={{ marginEnd: 12 }} />
      <View className="flex-1">
        <View className="flex-row items-center justify-between mb-2">
          <Skeleton width={90} height={14} />
          <Skeleton width={60} height={14} />
        </View>
        <Skeleton width="60%" height={12} style={{ marginBottom: 10 }} />
        <Skeleton width={110} height={30} rounded={8} />
      </View>
    </View>
  </Card>
);

const Invoices = () => {
  const { t } = useTranslation();
  const { data: invoices, isPending, refetch, isRefetching } = useInvoices();
  useScreenStatusBar({ style: "dark" });

  const openInvoice = async (url?: string) => {
    if (!url) return;
    try {
      await Linking.openURL(url);
    } catch {
      Alert.alert(t("general.error"));
    }
  };

  const handleRefresh = async () => {
    await refetch();
  };

  return (
    <Container
      noData={!isPending && !invoices?.length}
      onRefresh={handleRefresh}
      refreshingExternal={isRefetching}
    >
      <PaddingView className="pt-[70] pb-12">
        {isPending ? (
          <>
            <InvoiceCardSkeleton />
            <InvoiceCardSkeleton />
            <InvoiceCardSkeleton />
          </>
        ) : (
          invoices?.map((order: any) => (
            <Card
              key={order.id}
              backgroundColor={Colors.white}
              className="mb-3 border border-gray"
            >
              <View className="flex-row items-center">
                <View className="border border-gray rounded rounded-lg overflow-hidden bg-screenBG me-3">
                  <ImageWithLoader
                    source={{ uri: order?.provider?.logo }}
                    className="h-[64] w-[64]"
                    resizeMode="cover"
                  />
                </View>
                <View className="flex-1">
                  <View className="flex-row items-center justify-between mb-1">
                    <Text type="p4" className="text-mainTextColor">
                      {t("orders.orderNo")}:
                      <Text type="p4" className="text-textDarkGray">
                        {" "}#{order?.order_number ?? order?.id}
                      </Text>
                    </Text>
                    <Text type="p5" className="text-lightTextGray">
                      {order?.delivered_at
                        ? new Date(order.delivered_at).toLocaleDateString()
                        : ""}
                    </Text>
                  </View>
                  <View className="flex-row border-b border-b-gray pb-2 mb-2">
                    <Text type="p5" className="text-mainTextColor me-1">
                      {t("orders.provider")}:
                    </Text>
                    <Text type="p5" className="text-textDarkGray" numberOfLines={1}>
                      {order?.provider?.business_name}
                    </Text>
                  </View>
                  <View className="flex-row items-center justify-between">
                    <View className="flex-row items-center">
                      <FontAwesome5 name="receipt" size={11} color={Colors.secondary} />
                      <Text type="p4" className="text-secondary ms-1">
                        {order?.pricing?.total} {order?.pricing?.currency}
                      </Text>
                    </View>
                    <Pressable
                      text={t("invoices.viewInvoice")}
                      onPress={() => openInvoice(order?.invoice?.url)}
                      backgroundColor={Colors.secondary}
                      textStyle={{ color: Colors.white, fontSize: 12 }}
                      className="h-[32] px-3"
                      rounded={8}
                      icon={<Ionicons name="document-text-outline" size={14} color={Colors.white} />}
                    />
                  </View>
                </View>
              </View>
            </Card>
          ))
        )}
      </PaddingView>
    </Container>
  );
};

export default Invoices;
