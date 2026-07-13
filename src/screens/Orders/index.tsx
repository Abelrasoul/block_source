import {
  Card,
  Container,
  ImageWithLoader,
  PaddingView,
  Pressable,
  Skeleton,
  Text,
} from "@/comman";
import { useCustomerOrders } from "@/hooks/Queries/useCustomerOrders";
import { useScreenStatusBar } from "@/hooks/useScreenStatusBar";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import {
  Feather,
  FontAwesome5,
  MaterialCommunityIcons,
} from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import { I18nManager, ScrollView, View } from "react-native";

const CLIENT_STATUSES = ["all", "processing", "shipped", "delivered", "cancelled"];

// Maps each tab to the request sent via getOrders(): either an exact
// `status` match, or (for "cancelled") the broader `status_group`
// match so rejected orders are included alongside cancelled ones.
const STATUS_PARAM: Record<string, { value: string | null; group: boolean }> = {
  all: { value: null, group: false },
  processing: { value: "processing", group: false },
  shipped: { value: "shipped", group: false },
  delivered: { value: "delivered", group: false },
  cancelled: { value: "completed", group: true },
};

// Client-side safety net narrowing each tab to its exact status(es).
const STATUS_FILTER: Record<string, string[] | null> = {
  all: null,
  processing: ["processing"],
  shipped: ["shipped"],
  delivered: ["delivered"],
  cancelled: ["cancelled", "rejected"],
};

const Orders = () => {
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const { t } = useTranslation();
  const statusParam = STATUS_PARAM[selectedStatus];
  const {
    data: orders,
    isPending: isGetOrdersPinding,
    refetch,
  } = useCustomerOrders(statusParam.value, false, statusParam.group);
  const router = useRouter();
  const rtl = I18nManager.isRTL;
  useScreenStatusBar({ style: "dark" });

  // Client-side safety net: ensure each tab only shows orders whose
  // status exactly matches the selected tab, regardless of what the
  // backend returns for the `status`/`status_group` filter.
  const filteredOrders = useMemo(() => {
    const allowed = STATUS_FILTER[selectedStatus];
    if (!allowed) return orders;
    return orders?.filter((order: any) => allowed.includes(order?.status));
  }, [orders, selectedStatus]);

  const goToOrderDetails = (id: number) => {
    router.navigate({
      pathname: SCREENS_PATHS.APP.ORDERDETAILS,
      params: { id },
    });
  };

  const handleRefresh = async () => {
    await refetch();
  };

  const OrderCardSkeleton = () => (
    <Card backgroundColor={Colors.white} className="mb-3 border border-gray">
      <View className="flex-row items-center">
        <Skeleton
          width={80}
          height={80}
          rounded={8}
          style={{ marginEnd: 12 }}
        />
        <View className="flex-1">
          <View className="flex-row items-center justify-between mb-1">
            <Skeleton width={80} height={14} />
            <Skeleton width={60} height={14} />
          </View>
          <View className="flex-row border-b border-b-gray pb-2 mb-2">
            <Skeleton width="50%" height={12} />
          </View>
          <View className="flex-row items-center justify-between">
            <Skeleton width={70} height={14} />
            <Skeleton width={70} height={14} />
          </View>
        </View>
      </View>
    </Card>
  );
  return (
    <>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ maxHeight: 60 }} // ✅ limit height
        contentContainerStyle={{ alignItems: "center" }}
      >
        <View className="py-4 px-4 flex-row items-center">
          {CLIENT_STATUSES.map((status: string, i: number) => (
            <Pressable
              key={i}
              text={t(`orders.clientStatuses.${status}`)}
              backgroundColor={
                selectedStatus === status
                  ? Colors.orderStatusColor
                  : Colors.lightGray
              }
              onPress={() => setSelectedStatus(status)}
              textStyle={{
                color:
                  selectedStatus === status ? Colors.darkBackBG : Colors.black,
              }}
              className={`h-[35] ${rtl ? "px-4 ml-2" : "px-3 mr-2"}`}
            />
          ))}
        </View>
      </ScrollView>
      <Container
        noData={!filteredOrders?.length}
        onRefresh={handleRefresh}
        refreshingExternal={isGetOrdersPinding}
      >
        <PaddingView className="pb-12">
          {isGetOrdersPinding ? (
            <>
              <OrderCardSkeleton />
              <OrderCardSkeleton />
              <OrderCardSkeleton />
              <OrderCardSkeleton />
              <OrderCardSkeleton />
            </>
          ) : (
            filteredOrders &&
            filteredOrders?.map((order: any, i: number) => (
              <Card
                onPress={() => goToOrderDetails(order?.id)}
                backgroundColor={Colors.white}
                key={i}
                className="mb-3 border border-gray"
              >
                <View className="flex-row items-center">
                  <View className="border border-gray rounded rounded-lg overflow-hidden bg-screenBG me-3">
                    <ImageWithLoader
                      source={{ uri: order?.provider?.logo }}
                      className="h-[80] w-[80]"
                      resizeMode="cover"
                    />
                  </View>
                  <View className="flex-1">
                    <View className="flex-row items-ceter justify-between mb-1">
                      <Text type="p4" className="text-mainTextColor">
                        {t("orders.orderNo")}:
                        <Text type="p4" className="text-textDarkGray">
                          #{order?.id}
                        </Text>
                      </Text>
                      <View className="flex-row items-center">
                        <MaterialCommunityIcons
                          name="clock-fast"
                          size={17}
                          color={Colors.lightTextGray}
                        />
                        <Text type="p4" className="ms-1 text-lightTextGray">
                          {order?.created_at}
                        </Text>
                      </View>
                    </View>
                    <View className="flex-row border-b border-b-gray pb-1">
                      <Text type="p5" className="text-mainTextColor me-1">
                        {t("orders.provider")}:
                      </Text>
                      <Text type="p5" className="text-textDarkGray">
                        {order?.provider?.business_name}
                      </Text>
                    </View>
                    <View className="flex-1 flex-row mt-2">
                      <View className="flex-1 flex-row items-center">
                        <FontAwesome5
                          name="box"
                          size={10}
                          color={Colors.secondary}
                        />
                        <Text
                          type="p4"
                          className="text-secondary ms-1 mt-1 w-full"
                        >
                          {order?.status_label}
                        </Text>
                      </View>
                      <View className="flex-row items-center justify-end mt-1 -right-2">
                        <Text type="p4" className="text-secondary">
                          {t("orders.readMore")}
                        </Text>
                        <Feather
                          name={`chevron-${rtl ? "left" : "right"}`}
                          size={15}
                          color={Colors.secondary}
                        />
                      </View>
                    </View>
                  </View>
                </View>
              </Card>
            ))
          )}
        </PaddingView>
      </Container>
    </>
  );
};

export default Orders;
