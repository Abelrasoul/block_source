import { Card, Text } from "@/comman";
import { useOrderStatuses } from "@/hooks/Queries";
import Colors from "@/themes/colors";
import { useTranslation } from "react-i18next";
import { StyleSheet, View } from "react-native";
import { ScrollView } from "react-native-gesture-handler";

interface OrderProgressBarProps {
  orderDetails: {
    status: string;
  };
  userRole: "client" | "provider";
}

type OrderStatus = "pending" | "rejected" | "cancelled" | string;

const HIDDEN_STATUSES: OrderStatus[] = ["pending", "rejected", "cancelled"];

const isStatusVisible = (status: string): boolean => {
  return !HIDDEN_STATUSES.includes(status);
};

export const OrderProgressBar = ({
  orderDetails,
  userRole,
}: OrderProgressBarProps) => {
  const { data: orderStatuses } = useOrderStatuses();
  const { t } = useTranslation();

  if (!orderDetails?.status || !isStatusVisible(orderDetails.status)) {
    return null;
  }

  const rawStatuses = orderStatuses?.statuses_group ?? [];
  const statuses = rawStatuses.map((status: string, index: number) =>
    index === rawStatuses.length - 1 ? "delivered" : status,
  );

  const currentStatusIndex = statuses.indexOf(orderDetails.status);
  const progressPercentage = (currentStatusIndex / (statuses.length - 1)) * 100;
  const remainingPercentage = 80 - progressPercentage;

  console.log("progressPercentage", progressPercentage);
  console.log("remainingPercentage", remainingPercentage);
  console.log("USER ROLE:", userRole);
  return (
    <Card backgroundColor={Colors?.progressCardBG}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        style={{ direction: "rtl" }}
      >
        <View style={styles.container}>
          {/* Inactive (gray dashed) progress line */}
          <View
            style={[
              styles.progressLine,
              styles.inactiveLine,
              { width: `${remainingPercentage}%`, left: 40, right: 40 },
            ]}
          />

          {/* Active (green dashed) progress line */}
          <View
            style={[
              styles.progressLine,
              styles.activeLine,
              { width: `${progressPercentage}%`, right: 40 },
            ]}
          />

          {/* Status steps */}
          <View style={styles.stepsContainer}>
            {statuses.map((status: string, index: number) => (
              <StatusStep
                key={`${status}-${index}`}
                status={status}
                isActive={currentStatusIndex >= index}
                label={
                  status === "shipped"
                    ? userRole === "provider"
                      ? "في الطريق إلى العميل"
                      : "في الطريق إليك"
                    : t(`orders.${status}`)
                }
              />
            ))}
          </View>
        </View>
      </ScrollView>
    </Card>
  );
};

interface StatusStepProps {
  status: string;
  isActive: boolean;
  label: string;
}

const StatusStep = ({ isActive, label }: StatusStepProps) => (
  <View style={styles.stepContainer}>
    <View style={styles.stepCircle}>
      {isActive && <View style={styles.stepCircleActive} />}
    </View>
    <Text
      ellipsizeMode="tail"
      numberOfLines={1}
      type="p9"
      style={styles.stepLabel}
    >
      {label}
    </Text>
  </View>
);

const styles = StyleSheet.create({
  activeLine: {
    borderColor: Colors.tabsHeaderBackground,
    position: "absolute",
    right: 30, // Start from the right
  },
  stepsContainer: {
    flex: 1,
    // Change to row-reverse for RTL
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 10, // Add padding so the first/last circles aren't cut off
  },
  container: {
    justifyContent: "center",
    alignItems: "center",
    height: 50,
    position: "relative",
  },
  progressLine: {
    position: "absolute",
    top: 12,
    borderWidth: 1.5,
    borderStyle: "dotted",
  },
  inactiveLine: {
    borderColor: "#ddd",
  },

  stepContainer: {
    width: 80,
    alignItems: "center",
  },
  stepCircle: {
    width: 32,
    height: 32,
    flexShrink: 0,
    backgroundColor: Colors.white,
    borderRadius: 16,
    borderWidth: 4,
    borderColor: Colors.gray,
    alignItems: "center",
    justifyContent: "center",
  },
  stepCircleActive: {
    backgroundColor: Colors.green,
    width: 20,
    height: 20,
    borderRadius: 20,
  },
  stepLabel: {
    fontSize: 10,
    textAlign: "center",
    marginTop: 6,
  },
});
