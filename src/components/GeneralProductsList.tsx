import NoData from "@/comman/NoData";
import { ProductType } from "@/features/Providers/Types";
import Colors from "@/themes/colors";
import { t } from "i18next";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import ProductItem from "./ProductItem";

type CategoryType = {
  id: number;
  name: string;
  products: ProductType[];
};

const GeneralProductsList = ({
  categories,
  isPending,
}: {
  categories: CategoryType[];
  isPending: boolean;
}) => {
  const [expandedCategories, setExpandedCategories] = useState<
    Record<number, boolean>
  >({});
  // null => "All" (show every category section).
  const [selectedCategory, setSelectedCategory] = useState<number | null>(null);

  useEffect(() => {
    categories.forEach((category) => {
      console.log("==========");
      console.log("CATEGORY:", category.name);

      category.products.forEach((product) => {
        console.log(product.id, product.name);
      });
    });
  }, [categories]);
  if (isPending) {
    return (
      <ActivityIndicator
        color={Colors.secondary}
        size={30}
        className="mt-[20%]"
      />
    );
  }

  if (!categories?.length) {
    return <NoData />;
  }

  const visibleCategories = selectedCategory
    ? categories.filter((c) => c.id === selectedCategory)
    : categories;

  const toggleCategory = (id: number) => {
    setExpandedCategories((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  /* ---------- Symmetric two-column grid ---------- */
  const renderGrid = (products: ProductType[]) => {
    // Pad an odd list with a transparent spacer so the final row keeps two
    // equal columns and a lone card never stretches to full width.
    const data: (ProductType | { __spacer: true; id: number })[] =
      products.length % 2 === 1
        ? [...products, { __spacer: true, id: -1 }]
        : products;

    return (
      <FlatList
        data={data}
        numColumns={2}
        columnWrapperStyle={{
          gap: 12,
          alignItems: "stretch", // equal-height cards within each row
          marginBottom: 12,
        }}
        keyExtractor={(item, index) =>
          "__spacer" in item ? `spacer-${index}` : item.id.toString()
        }
        scrollEnabled={false}
        renderItem={({ item }) =>
          "__spacer" in item ? (
            <View style={{ flex: 1 }} />
          ) : (
            <ProductItem item={item} />
          )
        }
      />
    );
  };

  return (
    <View className="pb-6">
      {/* ============= CATEGORY TAB BAR ============= */}
      <View className="mb-3">
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, paddingVertical: 4 }}
        >
          <CategoryChip
            label={t("general.all")}
            active={selectedCategory === null}
            onPress={() => setSelectedCategory(null)}
          />
          {categories.map((cat) => (
            <CategoryChip
              key={cat.id}
              label={cat.name}
              active={selectedCategory === cat.id}
              onPress={() => setSelectedCategory(cat.id)}
            />
          ))}
        </ScrollView>
      </View>

      {/* ============= PRODUCT SECTIONS ============= */}
      {visibleCategories.map((category) => {
        const categoryProducts = category.products ?? [];
        const isExpanded = expandedCategories[category.id];
        const shown = isExpanded
          ? categoryProducts
          : categoryProducts.slice(0, 4);

        return (
          <View key={category.id} className="mb-1">
            {/* SECTION HEADER */}
            <View className="flex-row items-center justify-between mb-3">
              <View
                className="px-3 py-2 rounded-xl"
                style={{
                  backgroundColor: Colors.white,
                  shadowColor: "#000",
                  shadowOffset: { width: 0, height: 2 },
                  shadowOpacity: 0.12,
                  shadowRadius: 3,
                  elevation: 2,
                }}
              >
                <Text
                  className="text-sm font-medium text-center"
                  style={{ color: Colors.textDarkGray, letterSpacing: 0.3 }}
                >
                  {category.name}
                </Text>
              </View>

              {categoryProducts.length > 4 && (
                <TouchableOpacity
                  onPress={() => toggleCategory(category.id)}
                  activeOpacity={0.8}
                  className="px-4 py-2 rounded-xl"
                  style={{
                    backgroundColor: Colors.white,
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 2 },
                    shadowOpacity: 0.1,
                    shadowRadius: 2,
                    elevation: 2,
                  }}
                >
                  <Text className="text-sm font-medium text-gray-800 text-center">
                    {isExpanded ? t("general.showLess") : t("general.showAll")}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            {shown.length > 0 ? renderGrid(shown) : <NoData />}
          </View>
        );
      })}
    </View>
  );
};

/* ---------- Category chip ---------- */
const CategoryChip = ({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) => (
  <TouchableOpacity
    onPress={onPress}
    activeOpacity={0.85}
    style={{
      paddingHorizontal: 18,
      paddingVertical: 9,
      borderRadius: 999,
      borderWidth: 1,
      borderColor: active ? Colors.secondary : Colors.lightGray,
      backgroundColor: active ? Colors.secondary : Colors.white,
    }}
  >
    <Text
      style={{
        color: active ? Colors.white : Colors.textDarkGray,
        fontFamily: "Azer_Regular",
        fontSize: 13,
        letterSpacing: 0.2,
      }}
    >
      {label}
    </Text>
  </TouchableOpacity>
);

export default GeneralProductsList;
