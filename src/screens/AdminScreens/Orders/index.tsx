import { BrandIcon, NoData, Text } from "@/comman";
import { logout } from "@/features/Auth";
import { useAdminOrders } from "@/hooks/Queries/Admin/useAdminOrders";
import { useAppDispatch } from "@/hooks/reduxHooks";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  FlatList,
  I18nManager,
  RefreshControl,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const IS_RTL = I18nManager.isRTL;

const formatDate = (iso?: string): string => {
  if (!iso) return "";
  const d = new Date(iso);
  if (isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("ar-SA", { year: "numeric", month: "short", day: "numeric" });
};

const OrderCard = ({ order, onPress }: { order: any; onPress: () => void }) => {
  const hasDocument = !!order.admin_document_url;

  return (
    <TouchableOpacity
      onPress={onPress}
      activeOpacity={0.8}
      className="mx-4 mb-3 rounded-2xl bg-white border border-gray overflow-hidden"
      style={{ elevation: 1 }}
    >
      <View
        className="px-4 py-2"
        style={{ backgroundColor: hasDocument ? "#10B98120" : "#F59E0B20" }}
      >
        <View className="flex-row items-center justify-between">
          <Text type="p3" style={{ color: hasDocument ? "#10B981" : "#F59E0B", fontWeight: "600" }}>
            {hasDocument ? "تم رفع المستند ✓" : "في انتظار المستند"}
          </Text>
          <Text type="p4" className="text-lightTextGray">
            {formatDate(order.delivered_at ?? order.created_at)}
          </Text>
        </View>
      </View>

      <View className="px-4 py-3 gap-1">
        <View className="flex-row items-center justify-between">
          <Text type="h6" className="text-mainTextColor">
            طلب #{order.order_number ?? order.id}
          </Text>
          <Text type="p2" className="text-secondary font-bold">
            {order.total} ر.س
          </Text>
        </View>

        {order.user && (
          <View className="flex-row items-center gap-1">
            <Ionicons name="person-outline" size={14} color={Colors.lightTextGray ?? Colors.mainTextColor} />
            <Text type="p4" className="text-lightTextGray">
              {order.user.name}
            </Text>
          </View>
        )}

        {order.provider && (
          <View className="flex-row items-center gap-1">
            <Ionicons name="storefront-outline" size={14} color={Colors.lightTextGray ?? Colors.mainTextColor} />
            <Text type="p4" className="text-lightTextGray">
              {order.provider.name}
            </Text>
          </View>
        )}
      </View>

      <View className="px-4 pb-3">
        <View
          className="flex-row items-center justify-center gap-1 rounded-xl py-2"
          style={{ backgroundColor: Colors.secondary + "15" }}
        >
          <Text type="p4" style={{ color: Colors.secondary }}>
            {hasDocument ? "عرض التفاصيل ورفع مستند جديد" : "رفع مستند"}
          </Text>
          <Ionicons
            name={IS_RTL ? "chevron-back" : "chevron-forward"}
            size={14}
            color={Colors.secondary}
          />
        </View>
      </View>
    </TouchableOpacity>
  );
};

const AdminOrdersScreen = () => {
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { data: orders, isLoading, refetch, isRefetching } = useAdminOrders();

  const handleLogout = () => {
    dispatch(logout());
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: Colors.linen ?? "#F9F8F7" }}>
      {/* Header */}
      <View
        className="flex-row items-center px-4 py-3"
        style={{ backgroundColor: Colors.tabsHeaderBackground }}
      >
        <BrandIcon size={36} inline />
        <Text type="h5" className="flex-1 text-center text-white">
          الطلبات المكتملة
        </Text>
        <TouchableOpacity onPress={handleLogout} hitSlop={10}>
          <Ionicons name="log-out-outline" size={22} color="#fff" />
        </TouchableOpacity>
      </View>

      {isLoading ? (
        <View className="flex-1 items-center justify-center">
          <ActivityIndicator size="large" color={Colors.secondary} />
        </View>
      ) : (
        <FlatList
          data={orders ?? []}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={{ paddingTop: 16, paddingBottom: 40, flexGrow: 1 }}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              colors={[Colors.secondary]}
              tintColor={Colors.secondary}
            />
          }
          ListEmptyComponent={
            <View className="flex-1 items-center justify-center">
              <NoData />
              <Text type="p2" className="text-lightTextGray mt-2">
                لا توجد طلبات مكتملة
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <OrderCard
              order={item}
              onPress={() =>
                router.push({
                  pathname: SCREENS_PATHS.ADMIN.ORDERDETAILS as any,
                  params: { orderId: item.id },
                })
              }
            />
          )}
        />
      )}
    </SafeAreaView>
  );
};

export default AdminOrdersScreen;
