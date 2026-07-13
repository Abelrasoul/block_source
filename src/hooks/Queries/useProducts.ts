import {
  getGeneralProducts,
  getProductDetails,
  getProductDimensions,
  getProducts,
} from "@/features/Providers/requests";
import { ProductsParamsType } from "@/features/Providers/Types";
import { useQuery } from "@tanstack/react-query";

const useProducts = (id: number, params: ProductsParamsType | null) => {
  return useQuery({
    queryKey: ["products", id, params],
    queryFn: async () => {
      const res = await getProducts(id, params);
      return res?.data?.data ?? res?.data ?? res;
    },
  });
};

const useGeneralProducts = (params: ProductsParamsType | null = null) => {
  return useQuery({
    queryKey: ["general-products", params],
    queryFn: async () => {
      const res = await getGeneralProducts(params);
      return res?.data?.data ?? res?.data ?? res;
    },
  });
};

const useProductDetails = (id: number, type: string) => {
  return useQuery({
    queryKey: ["product", id, type],
    queryFn: async () => {
      const res = await getProductDetails(id, type);
      return res?.data?.data?.product ?? res?.data ?? res;
    },
  });
};

const useProductDimensions = () => {
  return useQuery({
    queryKey: ["dimensions"],
    queryFn: async () => {
      const res = await getProductDimensions();
      return res?.data?.data ?? res?.data ?? res;
    },
  });
};

export {
  useGeneralProducts,
  useProductDetails,
  useProductDimensions,
  useProducts
};

