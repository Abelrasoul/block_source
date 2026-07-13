import { SARIcon } from "@/assets";
import { ImageWithLoader, Text } from "@/comman";
import { ProductType } from "@/features/Providers/Types";
import { useAppSelector } from "@/hooks/reduxHooks";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "expo-router";
import { useTranslation } from "react-i18next";
import { StyleSheet, TouchableOpacity, View } from "react-native";
import QuantityCounter from "./QuantityCounter";

const ProductItem = ({ item }: { item: ProductType }) => {
  const router = useRouter();
  const { t } = useTranslation();
  const queryClient = useQueryClient();
  const { isAuthed } = useAppSelector((state) => state.auth);

  // Cart quantities are mirrored centrally by `useCartSync`. No per-card
  // dispatch here — the old effect wrote to Redux on every product render.

  const goToProductDetails = () => {
    queryClient.setQueryData(["product", item?.id, item?.type], item);
    router.navigate({
      pathname: SCREENS_PATHS.APP.PRODUCT,
      params: {
        id: item?.id,
        name: item?.name,
        type: item?.type,
      },
    });
  };

  return (
    // Outer wrapper carries the drop-shadow (no clipping); inner view clips
    // the image to the rounded corners. `flex-1` makes both columns equal
    // width, and the row stretches them to equal height (see grid below).
    <TouchableOpacity
      onPress={goToProductDetails}
      activeOpacity={0.85}
      style={styles.shadow}
    >
      <View style={styles.card}>
        {/* Image */}
        <ImageWithLoader
          source={{ uri: item?.image }}
          className="w-full"
          style={styles.image}
          resizeMode="contain"
        />

        <View style={styles.content}>
          <Text
            type="p6"
            style={styles.name}
            numberOfLines={2}
            ellipsizeMode="tail"
          >
            {item?.name}
          </Text>

          {!!item?.category?.name && (
            <View style={styles.categoryChip}>
              <Text
                type="p10"
                style={styles.categoryChipText}
                numberOfLines={1}
              >
                {item.category.name}
              </Text>
            </View>
          )}

          {!!item?.dimensions?.label && (
            <Text type="p10" className="text-lightTextGray" numberOfLines={1}>
              {t("products.size")} ({item?.dimensions?.label})
            </Text>
          )}

          {item?.price > 0 && (
            <View className="flex-row items-center mt-1">
              <Text type="h6" className="text-secondary me-1">
                {item?.price}
              </Text>
              <SARIcon color={Colors.secondary} />
            </View>
          )}
        </View>

        {/* QUANTITY — pinned to the bottom of the (stretched) card */}
        {isAuthed && (
          <View style={styles.actionSlot}>
            <QuantityCounter
              quantity={item?.cart_quantity}
              productId={item?.id}
              type={item?.type}
            />
          </View>
        )}
      </View>
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  shadow: {
    flex: 1,
    borderRadius: 16,
    backgroundColor: Colors.white,
    // iOS drop shadow
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    // Android
    elevation: 3,
  },
  card: {
    flex: 1,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: Colors.lightGray,
    backgroundColor: Colors.white,
  },
  image: {
    width: "100%",
    aspectRatio: 4 / 3,
    backgroundColor: Colors.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: 8,
    paddingTop: 6,
  },
  name: {
    minHeight: 30,
    marginBottom: 2,
  },
  categoryChip: {
    alignSelf: "flex-start",
    backgroundColor: Colors.lightBlueGray,
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
    marginBottom: 2,
  },
  categoryChipText: {
    color: Colors.textDarkGray,
    fontWeight: "500",
  },
  actionSlot: {
    marginTop: "auto",
  },
});

export default ProductItem;
