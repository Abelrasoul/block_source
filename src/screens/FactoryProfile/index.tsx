import {
  Card,
  Container,
  FilterModal,
  Input,
  KeyboardAvoidingView,
  NoData,
  PaddingView,
  Text,
} from "@/comman";
import { AppBottomSheetRef } from "@/comman/AppBottomSheetModal";
import { FactoryItem, ProductItem } from "@/components";
import { useProducts, useProviderDetails } from "@/hooks/Queries";
import { useAppSelector } from "@/hooks/reduxHooks";
import { useIsOnline } from "@/hooks/useIsOnline";
import { useScreenStatusBar } from "@/hooks/useScreenStatusBar";
import Colors from "@/themes/colors";
import Ionicons from "@expo/vector-icons/Ionicons";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { ActivityIndicator, FlatList, View } from "react-native";

const FactoryProfile = () => {
  const { id } = useLocalSearchParams<{ id: string }>();
  const providerId = Number(id);
  const location = useAppSelector((state) => state.location);
  const { data: provider } = useProviderDetails(providerId, location);
  const { t } = useTranslation();
  const [filters, setFilters] = useState<any>(null);
  const [search, setSearch] = useState<string>("");
  const { data: products, isPending } = useProducts(providerId, filters);
  const isOnline = useIsOnline();
  const filterModalRef = useRef<AppBottomSheetRef>(null);
  useScreenStatusBar({ style: "light" });

  const openSheet = useCallback(() => {
    filterModalRef.current?.present();
  }, []);

  const onFilter = (filters: any) => {
    const { dimensionId, ...rest } = filters;
    const formatted = Object.entries(rest)
      .filter(([_, value]) => value != null)
      .map(([key, value]) => `${key}:${value}`)
      .join(",");

    setFilters(() => {
      const next: any = {
        sort: formatted || undefined,
        search: search?.trim() || undefined,
      };
      if (dimensionId != null) {
        next.dimension_id = dimensionId;
      }
      return next;
    });
    filterModalRef?.current?.close();
  };

  return (
    <>
      <View
        className={`absolute ${isOnline ? "top-28" : "top-[120]"} z-10 px-4`}
      >
        <FactoryItem
          {...provider}
          containerClassName="w-full"
          imageClassName="w-18 h-18 mx-2"
          titleSize="p1"
          titleClassName="my-2"
        />
      </View>

      <KeyboardAvoidingView
        screenName="Product"
        className="flex-1 w-full bg-white"
      >
        <Container>
          {provider?.description && (
            <PaddingView
              className={`w-full items-center ${isOnline ? "mt-[250]" : "mt-[270]"}`}
            >
              <Card backgroundColor={Colors.white} className="w-full">
                <Text type="h5" className="text-mainTextColor my-2">
                  {t("providers.info")}
                </Text>
                <Card backgroundColor={Colors.descBG}>
                  <Text type="p3" className="text-lightTextGray">
                    {provider?.description}
                  </Text>
                </Card>
              </Card>
            </PaddingView>
          )}
          <Card backgroundColor={Colors.background} className="mt-4 pb-12">
            <Input
              containerClassName="my-4"
              icon={
                <Ionicons name="search-outline" size={24} color="#171A1C" />
              }
              placeholder={`${t("providers.search")}${provider?.business_name}...`}
              isFilter
              value={search}
              onChangeText={(text: string) => {
                setSearch(text);
                setFilters((prev: any) => ({ ...prev, search: text }));
              }}
              openFilterModal={openSheet}
            />
            {isPending ? (
              <ActivityIndicator
                color={Colors.secondary}
                size={30}
                className="mt-[20%]"
              />
            ) : (
              <FlatList
                data={!isPending ? products.products : []}
                renderItem={(item) => <ProductItem {...item} />}
                numColumns={2}
                columnWrapperStyle={{
                  justifyContent: "space-between",
                  gap: 10,
                  marginBottom: 10,
                }}
                contentContainerStyle={{ paddingHorizontal: 4 }}
                keyExtractor={(_, index) => index.toString()}
                scrollEnabled={false}
                ListEmptyComponent={() => <NoData />}
              />
            )}
          </Card>
        </Container>
      </KeyboardAvoidingView>
      <FilterModal
        ref={filterModalRef}
        onConfirm={onFilter}
        filterType="Products"
      />
    </>
  );
};

export default FactoryProfile;
