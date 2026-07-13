import { Card, Container, PaddingView, Skeleton } from "@/comman";
import { CartItem } from "@/components";
import { useCart } from "@/hooks/Queries";
import { useNavigation } from "@react-navigation/native";
import { useRouter } from "expo-router";
import {
  KeyboardAvoidingView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import Colors from "@/themes/colors";
import { t } from "i18next";
const Cart = () => {
  const navigation = useNavigation();
  const router = useRouter();
  const { data: cartItems, isPending, isFetching, refetch } = useCart();

  const carts = cartItems?.carts ?? [];

  const onRefetch = async () => {
    await refetch();
  };
  const CartItemSkeleton = () => (
    <Card backgroundColor={Colors.white} className="mb-4" shadow>
      <View style={{ flexDirection: "row", alignItems: "center" }}>
        <Skeleton
          width={80}
          height={80}
          rounded={10}
          style={{ marginRight: 12 }}
        />

        <View style={{ flex: 1 }}>
          <Skeleton width="70%" height={16} style={{ marginBottom: 8 }} />

          <Skeleton width="40%" height={14} style={{ marginBottom: 8 }} />

          <Skeleton width="30%" height={14} />
        </View>
      </View>
    </Card>
  );
  return (
    <Container onRefresh={onRefetch} refreshingExternal={isFetching}>
      <PaddingView>
        <KeyboardAvoidingView>
          {isPending || isFetching ? (
            <>
              <CartItemSkeleton />
              <CartItemSkeleton />
              <CartItemSkeleton />
            </>
          ) : carts.length > 0 ? (
            carts.map((cart: any, index: number) => (
              <CartItem key={cart.id ?? index} cart={cart} index={index} />
            ))
          ) : (
            <View
              style={{
                flex: 1,
                alignItems: "center",
                justifyContent: "center",
                paddingVertical: 60,
              }}
            >
              <Text
                style={{
                  fontSize: 18,
                  fontWeight: "600",
                  marginBottom: 8,
                }}
              >
                {t("cart.emptyCart")}
              </Text>

              <Text
                style={{
                  textAlign: "center",
                  color: "#777",
                  marginBottom: 24,
                }}
              >
                {t("cart.browse")}
              </Text>

              <TouchableOpacity
                style={{
                  backgroundColor: Colors.secondary,
                  paddingHorizontal: 24,
                  paddingVertical: 12,
                  borderRadius: 10,
                }}
                onPress={() => router.replace("/(tabs)/home")}
              >
                <Text style={{ color: "#fff", fontWeight: "600" }}>
                  {t("cart.goToProducts")}
                </Text>
              </TouchableOpacity>
            </View>
          )}
        </KeyboardAvoidingView>
      </PaddingView>
    </Container>
  );
};

export default Cart;
