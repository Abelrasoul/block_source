import { Card, Container, Input, KeyboardAwareScrollView, PaddingView, Pressable, Skeleton, Text } from "@/comman";
import { showToast } from "@/features/toaster";
import { useProductDimensions } from "@/hooks/Queries";
import { useProviderCategories, useProviderProduct, useUpdateProviderProduct } from "@/hooks/Queries/Provider/useProviderProducts";
import { useAppDispatch } from "@/hooks/reduxHooks";
import Colors from "@/themes/colors";
import { FontAwesome } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Image, Switch, TouchableOpacity, View } from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { SafeAreaView } from "react-native-safe-area-context";

const InputSkeleton = ({ height = 14 }: { height?: number }) => (
  <View className="mb-4">
    <Skeleton width="30%" height={12} style={{ marginBottom: 8 }} />
    <Skeleton width="100%" height={height} rounded={8} />
  </View>
);

const EditProductSkeleton = () => (
  <>
    <View className="self-center w-28 h-28 rounded-2xl mb-6 overflow-hidden">
      <Skeleton width="100%" height="100%" rounded={16} />
    </View>

    <Card backgroundColor={Colors.white} className="mb-4 border border-gray" rounded={12}>
      <InputSkeleton />
      <InputSkeleton />
      <InputSkeleton />
      <InputSkeleton height={90} />
      <InputSkeleton height={90} />
    </Card>

    <Card backgroundColor={Colors.white} className="mb-4 border border-gray" rounded={12}>
      <Skeleton width="40%" height={14} style={{ marginBottom: 12 }} />
      <View className="flex-row gap-2 mb-4">
        <View className="flex-1">
          <InputSkeleton />
        </View>
        <View className="flex-1">
          <InputSkeleton />
        </View>
        <View className="flex-1">
          <InputSkeleton />
        </View>
      </View>
      <InputSkeleton />
    </Card>

    <Card backgroundColor={Colors.white} className="mb-6 border border-gray flex-row items-center justify-between" rounded={12}>
      <Skeleton width="40%" height={14} />
      <Skeleton width={40} height={22} rounded={11} />
    </Card>
  </>
);

const EditProduct = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const { id } = useLocalSearchParams<{ id: string }>();
  const productId = Number(id);

  const { data, isPending: isLoading } = useProviderProduct(productId);
  const { data: categories } = useProviderCategories();
  const { data: dimensionsData } = useProductDimensions();

  const { mutate: updateProduct, isPending } = useUpdateProviderProduct();

  const [image, setImage] = useState<{ uri: string; name: string; type: string } | null>(null);
  const [form, setForm] = useState({
    sku: "",
    custom_category_id: "",
    custom_dimension_id: "",
    custom_name_ar: "",
    custom_name_en: "",
    custom_description_ar: "",
    custom_description_en: "",
    price: "",
    custom_width: "",
    custom_height: "",
    custom_depth: "",
    is_available: true,
  });

  useEffect(() => {
    if (data) {
      setForm({
        sku: data.sku ?? "",
        custom_category_id: data.custom_category_id ? String(data.custom_category_id) : "",
        custom_dimension_id: data.custom_dimension_id ? String(data.custom_dimension_id) : "",
        custom_name_ar: data.custom_name_ar ?? "",
        custom_name_en: data.custom_name_en ?? "",
        custom_description_ar: data.custom_description_ar ?? "",
        custom_description_en: data.custom_description_en ?? "",
        price: String(data.price ?? ""),
        custom_width: String(data.dimensions?.width ?? ""),
        custom_height: String(data.dimensions?.height ?? ""),
        custom_depth: String(data.dimensions?.depth ?? ""),
        is_available: !!data.is_available,
      });
    }
  }, [data]);

  const set = (key: keyof typeof form) => (val: string | boolean) =>
    setForm((f) => ({ ...f, [key]: val }));

  const categoryOptions =
    categories?.categories?.map((item: any) => ({
      label: item.name,
      value: String(item.id),
    })) ?? [];

  const dimensionOptions =
    dimensionsData?.dimensions?.map((item: any) => ({
      label: item.label,
      value: String(item.id),
      width: item.width,
      height: item.height,
      depth: item.depth,
    })) ?? [];

  const onSelectDimension = (item: { value: string; width: number; height: number; depth: number }) => {
    setForm((f) => ({
      ...f,
      custom_dimension_id: String(item.value),
      custom_width: String(item.width ?? ""),
      custom_height: String(item.height ?? ""),
      custom_depth: String(item.depth ?? ""),
    }));
  };

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert(t("general.permissionDenied"), t("general.allowPhotos"));
      return;
    }
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ["images"],
      allowsEditing: true,
      quality: 0.85,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    const ext = asset.uri.split(".").pop() ?? "jpg";
    setImage({ uri: asset.uri, name: `product.${ext}`, type: `image/${ext}` });
  };

  const handleSubmit = () => {
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (k === "is_available") fd.append(k, v ? "1" : "0");
      else if (String(v).trim()) fd.append(k, String(v));
    });
    if (image) {
      fd.append("image", { uri: image.uri, name: image.name, type: image.type } as any);
    }

    updateProduct(
      { id: productId, formData: fd },
      {
        onSuccess: (res: any) => {
          dispatch(showToast(res?.data?.message ?? t("providerProducts.updated")));
          router.back();
        },
        onError: (err: any) => {
          dispatch(showToast(err?.response?.data?.message ?? t("general.error")));
        },
      }
    );
  };

  const currentImage = image?.uri ?? data?.image;

  return (
    <SafeAreaView className="flex-1 bg-screenBG">
      <Container noData={false}>
        <KeyboardAwareScrollView>
          <PaddingView className="mt-[70] pb-10">
            {isLoading ? (
              <EditProductSkeleton />
            ) : (
              <>
                {/* Image picker */}
                <TouchableOpacity
                  onPress={pickImage}
                  className="self-center w-28 h-28 rounded-2xl bg-white border-2 border-dashed border-gray items-center justify-center mb-6"
                >
                  {currentImage ? (
                    <Image source={{ uri: currentImage }} className="w-full h-full rounded-2xl" resizeMode="cover" />
                  ) : (
                    <View className="items-center">
                      <FontAwesome name="camera" size={28} color={Colors.lightTextGray} />
                      <Text type="p5" className="text-lightTextGray mt-1">{t("providerProducts.addImage")}</Text>
                    </View>
                  )}
                </TouchableOpacity>

                <Card backgroundColor={Colors.white} className="mb-4 border border-gray" rounded={12}>
                  <Input label={t("providerProducts.sku")} value={form.sku} onChangeText={set("sku")} />
                  <Input label={t("providerProducts.nameAr")} value={form.custom_name_ar} onChangeText={set("custom_name_ar")} required />
                  <Input label={t("providerProducts.nameEn")} value={form.custom_name_en} onChangeText={set("custom_name_en")} />
                  <Input label={t("providerProducts.descAr")} value={form.custom_description_ar} onChangeText={set("custom_description_ar")} multiline inputHeight={90} />
                  <Input label={t("providerProducts.descEn")} value={form.custom_description_en} onChangeText={set("custom_description_en")} multiline inputHeight={90} />
                </Card>

                <View className="mb-4">
                  <Text type="p3" className="mb-2">
                    {t("providerProducts.category")}
                  </Text>
                  <Card backgroundColor={Colors.white} className="mb-4 border border-gray" rounded={12}>
                    <Dropdown
                      style={{
                        height: 50,
                        borderWidth: 1,
                        borderColor: "#E5E7EB",
                        borderRadius: 12,
                        paddingHorizontal: 12,
                        backgroundColor: "#FFF",
                      }}
                      data={categoryOptions}
                      labelField="label"
                      valueField="value"
                      value={form.custom_category_id}
                      placeholder={t("providerProducts.selectCategory")}
                      selectedTextStyle={{
                        color: Colors.mainTextColor,
                        fontSize: 14,
                      }}
                      placeholderStyle={{
                        color: Colors.lightTextGray,
                      }}
                      onChange={(item) => set("custom_category_id")(String(item.value))}
                    />
                  </Card>
                </View>

                <Card backgroundColor={Colors.white} className="mb-4 border border-gray" rounded={12}>
                  <Text type="p3" className="text-mainTextColor font-bold mb-2">
                    {t("providerProducts.dimensions")} (cm)
                  </Text>
                  <Dropdown
                    style={{
                      height: 50,
                      borderWidth: 1,
                      borderColor: "#E5E7EB",
                      borderRadius: 12,
                      paddingHorizontal: 12,
                      backgroundColor: "#FFF",
                      marginBottom: 12,
                    }}
                    data={dimensionOptions}
                    labelField="label"
                    valueField="value"
                    value={form.custom_dimension_id}
                    placeholder={t("general.selectDimensions")}
                    selectedTextStyle={{
                      color: Colors.mainTextColor,
                      fontSize: 14,
                    }}
                    placeholderStyle={{
                      color: Colors.lightTextGray,
                    }}
                    onChange={onSelectDimension}
                  />
                  <View className="flex-row gap-2">
                    <View className="flex-1">
                      <Input label={t("providerProducts.width")} value={form.custom_width} onChangeText={set("custom_width")} keyboardType="decimal-pad" />
                    </View>
                    <View className="flex-1">
                      <Input label={t("providerProducts.height")} value={form.custom_height} onChangeText={set("custom_height")} keyboardType="decimal-pad" />
                    </View>
                    <View className="flex-1">
                      <Input label={t("providerProducts.depth")} value={form.custom_depth} onChangeText={set("custom_depth")} keyboardType="decimal-pad" />
                    </View>
                  </View>
                  <Input label={t("providerProducts.price")} value={form.price} onChangeText={set("price")} keyboardType="decimal-pad" />
                </Card>

                <Card backgroundColor={Colors.white} className="mb-6 border border-gray flex-row items-center justify-between" rounded={12}>
                  <Text type="p3" className="text-mainTextColor">{t("providerProducts.available")}</Text>
                  <Switch
                    value={form.is_available}
                    onValueChange={(v) => set("is_available")(v)}
                    trackColor={{ true: Colors.secondary, false: Colors.gray }}
                    thumbColor={Colors.white}
                  />
                </Card>

                <Pressable
                  text={t("providerProducts.save")}
                  onPress={handleSubmit}
                  backgroundColor={Colors.secondary}
                  textStyle={{ color: Colors.white }}
                  className="h-12"
                  rounded={12}
                  loader={isPending}
                />
              </>
            )}
          </PaddingView>
        </KeyboardAwareScrollView>
      </Container>
    </SafeAreaView>
  );
};

export default EditProduct;
