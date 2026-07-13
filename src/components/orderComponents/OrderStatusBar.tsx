import { Card, Text } from "@/comman";
import Colors from "@/themes/colors";
import Ionicons from "@expo/vector-icons/Ionicons";
import { t } from "i18next";
import { View } from "react-native";

export const OrderStatusBar = ({
  orderDetails,
  userRole,
}: {
  orderDetails: any;
  userRole: "client" | "provider";
}) => {
  const statusMap: any = {
    pending: {
      client: "orders.pending_client",
      provider: "orders.pending_provider",
    },
    // 🔥 مستقبلاً تضيف:
    // accepted: { client: "...", provider: "..." },
  };
  console.log("offer:", orderDetails?.offer);
  console.log("FULL ORDER:", orderDetails);
  console.log("role:", userRole);

  const getStatusText = () => {
    const status = orderDetails?.status?.toLowerCase();
    const role = userRole || "client";

    // 🔥 تحقق هل يوجد عروض فعلاً
    const hasOffers = orderDetails?.providers?.some((p: any) => p?.offer);

    if (status === "pending") {
      // 🟡 لا يوجد عروض
      if (!hasOffers) {
        return role === "client"
          ? t("orders.pending_waiting_price")
          : t("orders.pending_provider_wait_price");
      }

      // 🟡 يوجد عروض
      return role === "client"
        ? t("orders.pending_waiting_accept")
        : t("orders.pending_provider_wait_accept");
    }

    return orderDetails?.status_label;
  };

  if (orderDetails?.status !== "pending") return null;

  return (
    <View>
      <Card
        backgroundColor={Colors.green}
        className="h-[50] w-[100%] justify-center"
      >
        <View className="flex-row items-center">
          <Ionicons name="alarm-outline" size={20} color={Colors.white} />

          <Text type="h6" className="text-white mt-1 ms-1">
            {getStatusText()}
          </Text>
        </View>
      </Card>
    </View>
  );
};
