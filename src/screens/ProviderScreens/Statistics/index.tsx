import { Card, Container, PaddingView, Skeleton, Text } from "@/comman";
import useProviderStats from "@/hooks/Queries/Provider/useProviderStats";
import { useIsOnline } from "@/hooks/useIsOnline";
import Colors from "@/themes/colors";
import { Feather, FontAwesome5, MaterialCommunityIcons } from "@expo/vector-icons";
import { useTranslation } from "react-i18next";
import { ScrollView, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const fmt = (val: number) =>
  (val ?? 0).toLocaleString("en-SA", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }) + " SAR";

const StatCard = ({
  label,
  value,
  icon,
  color,
}: {
  label: string;
  value: number | string;
  icon: React.ReactNode;
  color: string;
}) => (
  <Card
    backgroundColor={Colors.white}
    className="flex-1 mx-1 items-center border border-gray"
    rounded={12}
  >
    <View
      style={{ backgroundColor: color + "20" }}
      className="w-10 h-10 rounded-full items-center justify-center mb-2"
    >
      {icon}
    </View>
    <Text type="h3" className="text-mainTextColor font-bold">
      {value ?? 0}
    </Text>
    <Text type="p5" className="text-lightTextGray text-center mt-1">
      {label}
    </Text>
  </Card>
);

const FinancialRow = ({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) => (
  <View className="flex-row items-center justify-between py-2 border-b border-gray">
    <Text type="p3" className="text-mainTextColor">
      {label}
    </Text>
    <Text
      type="p3"
      style={highlight ? { color: Colors.secondary, fontWeight: "700" } : {}}
      className="text-textDarkGray"
    >
      {value}
    </Text>
  </View>
);

const StatCardSkeleton = () => (
  <Card
    backgroundColor={Colors.white}
    className="flex-1 mx-1 items-center border border-gray"
    rounded={12}
  >
    <Skeleton width={40} height={40} rounded={20} style={{ marginBottom: 8 }} />
    <Skeleton width={48} height={20} style={{ marginBottom: 6 }} />
    <Skeleton width={70} height={12} />
  </Card>
);

const FinancialRowSkeleton = () => (
  <View className="flex-row items-center justify-between py-2 border-b border-gray">
    <Skeleton width={130} height={14} />
    <Skeleton width={80} height={14} />
  </View>
);

const OrderCardSkeleton = () => (
  <Card backgroundColor={Colors.white} className="mb-3 border border-gray" rounded={10}>
    <View className="flex-row items-center justify-between mb-1">
      <Skeleton width={90} height={14} />
      <Skeleton width={70} height={12} />
    </View>
    <View className="flex-row flex-wrap gap-2 mt-2">
      <Skeleton width={70} height={12} style={{ marginRight: 12 }} />
      <Skeleton width={90} height={12} style={{ marginRight: 12 }} />
      <Skeleton width={90} height={12} style={{ marginRight: 12 }} />
      <Skeleton width={80} height={12} />
    </View>
  </Card>
);

const Statistics = () => {
  const { t } = useTranslation();
  const { data, isPending, isFetching, refetch, page, setPage } = useProviderStats();
  const isOnline = useIsOnline();

  const counts = data?.order_counts ?? {};
  const fin = data?.financials ?? {};
  const orders = data?.delivered_orders ?? {};

  const handleRefresh = async () => await refetch();

  return (
    <SafeAreaView className="flex-1 bg-screenBG">
      <Container
        className={isOnline ? "mt-[60]" : "mt-[85]"}
        onRefresh={() => { refetch(); }}
        refreshingExternal={isFetching}
        noData={false}
      >
        <PaddingView className="pb-8">
          {isPending ? (
            <>
              {/* Stat cards */}
              <View className="flex-row mt-4 mb-3">
                <StatCardSkeleton />
                <StatCardSkeleton />
              </View>
              <View className="flex-row mb-4">
                <StatCardSkeleton />
                <StatCardSkeleton />
              </View>

              {/* Financial summary */}
              <Card backgroundColor={Colors.white} className="mb-4 border border-gray" rounded={12}>
                <Skeleton width={140} height={18} style={{ marginBottom: 12 }} />
                <FinancialRowSkeleton />
                <FinancialRowSkeleton />
                <FinancialRowSkeleton />
                <FinancialRowSkeleton />
                <FinancialRowSkeleton />
              </Card>

              {/* Delivered orders */}
              <Skeleton width={160} height={18} style={{ marginBottom: 12 }} />
              <OrderCardSkeleton />
              <OrderCardSkeleton />
              <OrderCardSkeleton />
              <OrderCardSkeleton />
            </>
          ) : (
            <>
              {/* Stat cards */}
              <View className="flex-row mt-4 mb-3">
                <StatCard
                  label={t("providerStats.pending")}
                  value={counts.pending ?? 0}
                  color={Colors.secondary}
                  icon={<MaterialCommunityIcons name="clock-outline" size={20} color={Colors.secondary} />}
                />
                <StatCard
                  label={t("providerStats.processing")}
                  value={counts.processing ?? 0}
                  color={Colors.tabsHeaderBackground}
                  icon={<FontAwesome5 name="spinner" size={18} color={Colors.tabsHeaderBackground} />}
                />
              </View>
              <View className="flex-row mb-4">
                <StatCard
                  label={t("providerStats.completed")}
                  value={counts.completed ?? 0}
                  color={Colors.green}
                  icon={<Feather name="check-circle" size={20} color={Colors.green} />}
                />
                <StatCard
                  label={t("providerStats.totalProducts")}
                  value={data?.total_products ?? 0}
                  color={Colors.blue}
                  icon={<FontAwesome5 name="boxes" size={18} color={Colors.blue} />}
                />
              </View>

              {/* Financial summary */}
              <Card backgroundColor={Colors.white} className="mb-4 border border-gray" rounded={12}>
                <Text type="p1" className="text-mainTextColor font-bold mb-2">
                  {t("providerStats.financials")}
                </Text>
                <FinancialRow label={t("providerStats.revenue")} value={fmt(fin.total_revenue)} />
                <FinancialRow label={t("providerStats.vat")} value={fmt(fin.vat_amount)} />
                <FinancialRow label={t("providerStats.tax")} value={fmt(fin.total_with_tax)} />
                <FinancialRow label={t("providerStats.commission")} value={fmt(fin.platform_commission)} />
                <FinancialRow label={t("providerStats.profit")} value={fmt(fin.my_profit)} highlight />
              </Card>

              {/* Delivered orders */}
              <Text type="p1" className="text-mainTextColor font-bold mb-3">
                {t("providerStats.deliveredOrders")}
              </Text>

              {orders?.data?.map((order: any, i: number) => (
                <Card
                  key={i}
                  backgroundColor={Colors.white}
                  className="mb-3 border border-gray"
                  rounded={10}
                >
                  <View className="flex-row items-center justify-between mb-1">
                    <Text type="p3" className="text-mainTextColor font-bold">
                      #{order.order_number}
                    </Text>
                    <Text type="p5" className="text-lightTextGray">
                      {order.delivered_at}
                    </Text>
                  </View>
                  <View className="flex-row flex-wrap gap-2 mt-1">
                    <View className="flex-row items-center me-3">
                      <FontAwesome5 name="box" size={12} color={Colors.lightTextGray} />
                      <Text type="p5" className="text-lightTextGray ms-1">
                        {order.items_count} {t("providerStats.items")}
                      </Text>
                    </View>
                    <View className="flex-row items-center me-3">
                      <Text type="p5" className="text-lightTextGray">
                        {t("providerStats.subtotal")}: {fmt(order.subtotal)}
                      </Text>
                    </View>
                    <View className="flex-row items-center me-3">
                      <Text type="p5" className="text-lightTextGray">
                        {t("providerStats.commission")}: {fmt(order.commission_amount)}
                      </Text>
                    </View>
                    <View className="flex-row items-center">
                      <Text type="p5" style={{ color: Colors.secondary, fontWeight: "700" }}>
                        {t("providerStats.net")}: {fmt(order.provider_amount)}
                      </Text>
                    </View>
                  </View>
                </Card>
              ))}
            </>
          )}

          {/* Pagination */}
          {!isPending && orders?.last_page > 1 && (
            <View className="flex-row items-center justify-center mt-2 gap-4">
              <TouchableOpacity
                disabled={page <= 1}
                onPress={() => setPage(page - 1)}
                className="px-4 py-2 rounded-lg bg-white border border-gray"
              >
                <Text type="p3" className={page <= 1 ? "text-lightGray" : "text-secondary"}>
                  {t("general.prev")}
                </Text>
              </TouchableOpacity>
              <Text type="p3" className="text-mainTextColor">
                {page} / {orders.last_page}
              </Text>
              <TouchableOpacity
                disabled={page >= orders.last_page}
                onPress={() => setPage(page + 1)}
                className="px-4 py-2 rounded-lg bg-white border border-gray"
              >
                <Text type="p3" className={page >= orders.last_page ? "text-lightGray" : "text-secondary"}>
                  {t("general.next")}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </PaddingView>
      </Container>
    </SafeAreaView>
  );
};

export default Statistics;
