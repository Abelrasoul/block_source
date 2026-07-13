import {
  Card,
  Input,
  KeyboardAwareScrollView,
  PaddingView,
  Pressable,
  Text,
} from "@/comman";
import { showToast } from "@/features/toaster";
import { useProductDimensions } from "@/hooks/Queries";
import {
  CatalogProduct,
  useCatalogImages,
  useCreateProviderProduct,
  useProviderCategories,
} from "@/hooks/Queries/Provider/useProviderProducts";
import { useAppDispatch } from "@/hooks/reduxHooks";
import Colors from "@/themes/colors";
import { AntDesign, FontAwesome } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useMemo, useState } from "react";
import { useTranslation } from "react-i18next";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  I18nManager,
  Image,
  Modal,
  Switch,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { Dropdown } from "react-native-element-dropdown";
import { SafeAreaView } from "react-native-safe-area-context";

const CreateProduct = () => {
  const { t } = useTranslation();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const rtl = I18nManager.isRTL;
  const { mutate: createProduct, isPending } = useCreateProviderProduct();
  const { data: catalogProducts, isLoading: isCatalogLoading } = useCatalogImages();

  const [image, setImage] = useState<{
    uri: string;
    name: string;
    type: string;
  } | null>(null);
  const [catalogProduct, setCatalogProduct] = useState<CatalogProduct | null>(null);
  const [showCatalog, setShowCatalog] = useState(false);
  const [catalogSearch, setCatalogSearch] = useState("");

  const { data: categories } = useProviderCategories();
  const { data: dimensionsData } = useProductDimensions();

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

  const set = (key: keyof typeof form) => (val: string | boolean) =>
    setForm((f) => ({ ...f, [key]: val }));

  const previewUri = image?.uri ?? catalogProduct?.image ?? null;

  const filteredCatalog = useMemo(() => {
    const q = catalogSearch.trim().toLowerCase();
    if (!q) return catalogProducts ?? [];
    return (catalogProducts ?? []).filter((p) =>
      p.name.toLowerCase().includes(q)
    );
  }, [catalogProducts, catalogSearch]);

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
    setCatalogProduct(null);
  };

  const onSelectCatalogProduct = (item: CatalogProduct) => {
    setCatalogProduct(item);
    setImage(null);
    setShowCatalog(false);
    setCatalogSearch("");
    setForm((prev) => ({
      ...prev,
      custom_name_ar: prev.custom_name_ar || item.name,
      custom_name_en: prev.custom_name_en || item.name,
    }));
  };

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

  const onSelectDimension = (item: {
    value: string;
    width: number;
    height: number;
    depth: number;
  }) => {
    setForm((prev) => ({
      ...prev,
      custom_dimension_id: String(item.value),
      custom_width: String(item.width ?? ""),
      custom_height: String(item.height ?? ""),
      custom_depth: String(item.depth ?? ""),
    }));
  };

  const handleSubmit = () => {
    if (!form.custom_category_id) {
      dispatch(showToast(t("providerProducts.selectCategory")));
      return;
    }
    if (!form.custom_name_ar) {
      dispatch(showToast(t("providerProducts.requiredFields")));
      return;
    }

    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (k === "is_available") fd.append(k, v ? "1" : "0");
      else if (String(v).trim()) fd.append(k, String(v));
    });

    if (image) {
      fd.append("image", { uri: image.uri, name: image.name, type: image.type } as any);
    } else if (catalogProduct) {
      fd.append("catalog_image_path", catalogProduct.image_path);
      fd.append("product_id", String(catalogProduct.id));
    }

    createProduct(fd, {
      onSuccess: (res: any) => {
        dispatch(showToast(res?.data?.message ?? t("providerProducts.created")));
        router.back();
      },
      onError: (err: any) => {
        const msg = err?.response?.data?.message ?? t("general.error");
        dispatch(showToast(msg));
      },
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-screenBG">
      <KeyboardAwareScrollView>
        <PaddingView className="mt-[70] pb-10">
          {/* Image area */}
          <View className="items-center mb-6 gap-3">
            <TouchableOpacity
              onPress={pickImage}
              className="w-28 h-28 rounded-2xl bg-white border-2 border-dashed border-gray items-center justify-center"
            >
              {previewUri ? (
                <Image
                  source={{ uri: previewUri }}
                  className="w-full h-full rounded-2xl"
                  resizeMode="cover"
                />
              ) : (
                <View className="items-center">
                  <FontAwesome name="camera" size={28} color={Colors.lightTextGray} />
                  <Text type="p5" className="text-lightTextGray mt-1">
                    {t("providerProducts.addImage")}
                  </Text>
                </View>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => setShowCatalog(true)}
              className="flex-row items-center gap-2 px-4 py-2 rounded-xl border border-gray bg-white"
            >
              <AntDesign name="appstore" size={16} color={Colors.secondary} />
              <Text type="p4" className="text-secondary">
                {catalogProduct
                  ? catalogProduct.name
                  : t("providerProducts.selectFromCatalog")}
              </Text>
              {catalogProduct && (
                <TouchableOpacity
                  onPress={() => setCatalogProduct(null)}
                  hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                >
                  <AntDesign name="close" size={14} color={Colors.lightTextGray} />
                </TouchableOpacity>
              )}
            </TouchableOpacity>
          </View>

          <Card
            backgroundColor={Colors.white}
            className="mb-4 border border-gray"
            rounded={12}
          >
            <Input
              label={t("providerProducts.sku")}
              value={form.sku}
              onChangeText={set("sku")}
              required
            />
            <Input
              label={t("providerProducts.nameAr")}
              value={form.custom_name_ar}
              onChangeText={set("custom_name_ar")}
              required
            />
            <Input
              label={t("providerProducts.nameEn")}
              value={form.custom_name_en}
              onChangeText={set("custom_name_en")}
            />
            <Input
              label={t("providerProducts.descAr")}
              value={form.custom_description_ar}
              onChangeText={set("custom_description_ar")}
              multiline
              inputHeight={90}
            />
            <Input
              label={t("providerProducts.descEn")}
              value={form.custom_description_en}
              onChangeText={set("custom_description_en")}
              multiline
              inputHeight={90}
            />
          </Card>

          <View className="mb-4">
            <Text type="p3" className="mb-2">
              {t("providerProducts.category")}
            </Text>
            <Card
              backgroundColor={Colors.white}
              className="mb-4 border border-gray"
              rounded={12}
            >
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
                selectedTextStyle={{ color: Colors.mainTextColor, fontSize: 14, textAlign: rtl ? "right" : "left" }}
                placeholderStyle={{ color: Colors.lightTextGray, textAlign: rtl ? "right" : "left" }}
                itemTextStyle={{ textAlign: rtl ? "right" : "left" }}
                rtl={rtl}
                onChange={(item) => {
                  setForm((prev) => ({
                    ...prev,
                    custom_category_id: String(item.value),
                    custom_name_ar: prev.custom_name_ar || item.label,
                    custom_name_en: prev.custom_name_en || item.label,
                    custom_description_ar:
                      prev.custom_description_ar || `منتج من فئة ${item.label}`,
                    custom_description_en:
                      prev.custom_description_en ||
                      `Product from ${item.label} category`,
                  }));
                }}
              />
            </Card>
          </View>

          <Card
            backgroundColor={Colors.white}
            className="mb-4 border border-gray"
            rounded={12}
          >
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
              selectedTextStyle={{ color: Colors.mainTextColor, fontSize: 14, textAlign: rtl ? "right" : "left" }}
              placeholderStyle={{ color: Colors.lightTextGray, textAlign: rtl ? "right" : "left" }}
              itemTextStyle={{ textAlign: rtl ? "right" : "left" }}
              rtl={rtl}
              onChange={onSelectDimension}
            />
            <View className="flex-row gap-2">
              <View className="flex-1">
                <Input
                  label={t("providerProducts.width")}
                  value={form.custom_width}
                  onChangeText={set("custom_width")}
                  keyboardType="decimal-pad"
                />
              </View>
              <View className="flex-1">
                <Input
                  label={t("providerProducts.height")}
                  value={form.custom_height}
                  onChangeText={set("custom_height")}
                  keyboardType="decimal-pad"
                />
              </View>
              <View className="flex-1">
                <Input
                  label={t("providerProducts.depth")}
                  value={form.custom_depth}
                  onChangeText={set("custom_depth")}
                  keyboardType="decimal-pad"
                />
              </View>
            </View>
            <Input
              label={t("providerProducts.price")}
              value={form.price}
              onChangeText={set("price")}
              keyboardType="decimal-pad"
            />
          </Card>

          <Card
            backgroundColor={Colors.white}
            className="mb-6 border border-gray flex-row items-center justify-between"
            rounded={12}
          >
            <Text type="p3" className="text-mainTextColor">
              {t("providerProducts.available")}
            </Text>
            <Switch
              value={form.is_available}
              onValueChange={(v) => set("is_available")(v)}
              trackColor={{ true: Colors.secondary, false: Colors.gray }}
              thumbColor={Colors.white}
            />
          </Card>

          <View className="flex-row gap-3">
            <TouchableOpacity
              onPress={() => router.back()}
              className="flex-1 h-12 rounded-xl border border-gray items-center justify-center bg-white"
            >
              <View className="flex-row items-center">
                <AntDesign name="close" size={16} color={Colors.mainTextColor} />
                <Text type="p3" className="ms-2 text-mainTextColor">
                  {t("general.cancel")}
                </Text>
              </View>
            </TouchableOpacity>
            <Pressable
              text={t("providerProducts.save")}
              onPress={handleSubmit}
              backgroundColor={Colors.secondary}
              textStyle={{ color: Colors.white }}
              className="flex-1 h-12"
              rounded={12}
              loader={isPending}
            />
          </View>
        </PaddingView>
      </KeyboardAwareScrollView>

      {/* Catalog picker modal */}
      <Modal
        visible={showCatalog}
        animationType="slide"
        onRequestClose={() => setShowCatalog(false)}
      >
        <SafeAreaView className="flex-1 bg-screenBG">
          <View className="flex-row items-center px-4 pt-4 pb-2 gap-3">
            <TouchableOpacity onPress={() => setShowCatalog(false)}>
              <AntDesign name={rtl ? "arrow-right" : "arrow-left"} size={22} color={Colors.mainTextColor} />
            </TouchableOpacity>
            <Text type="h5" className="flex-1 text-mainTextColor">
              {t("providerProducts.selectFromCatalog")}
            </Text>
          </View>

          <View className="mx-4 mb-3 flex-row items-center bg-white rounded-xl border border-gray px-3 gap-2">
            <AntDesign name="search" size={16} color={Colors.lightTextGray} />
            <TextInput
              className="flex-1 h-11 text-mainTextColor"
              placeholder={t("providerProducts.search")}
              value={catalogSearch}
              onChangeText={setCatalogSearch}
              placeholderTextColor={Colors.lightTextGray}
              textAlign={rtl ? "right" : "left"}
            />
            {catalogSearch.length > 0 && (
              <TouchableOpacity onPress={() => setCatalogSearch("")}>
                <AntDesign name="close" size={14} color={Colors.lightTextGray} />
              </TouchableOpacity>
            )}
          </View>

          {isCatalogLoading ? (
            <View className="flex-1 items-center justify-center">
              <ActivityIndicator color={Colors.secondary} />
            </View>
          ) : filteredCatalog.length === 0 ? (
            <View className="flex-1 items-center justify-center">
              <Text type="p3" className="text-lightTextGray">
                {t("general.noData")}
              </Text>
            </View>
          ) : (
            <FlatList
              data={filteredCatalog}
              keyExtractor={(item) => String(item.id)}
              numColumns={3}
              contentContainerStyle={{ padding: 12 }}
              columnWrapperStyle={{ gap: 8, marginBottom: 8 }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  onPress={() => onSelectCatalogProduct(item)}
                  className="flex-1 rounded-xl overflow-hidden bg-white border border-gray"
                  style={{
                    borderColor:
                      catalogProduct?.id === item.id
                        ? Colors.secondary
                        : Colors.gray,
                    borderWidth: catalogProduct?.id === item.id ? 2 : 1,
                  }}
                >
                  <Image
                    source={{ uri: item.image }}
                    style={{ width: "100%", aspectRatio: 1 }}
                    resizeMode="cover"
                  />
                  <Text
                    type="p5"
                    numberOfLines={2}
                    className="text-mainTextColor p-1"
                  >
                    {item.name}
                  </Text>
                </TouchableOpacity>
              )}
            />
          )}
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

export default CreateProduct;
