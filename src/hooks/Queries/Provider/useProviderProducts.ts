import { client } from "@/core/ClientConnection";
import { store } from "@/core/store";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const multipartFetch = async (
  endpoint: string,
  formData: FormData,
): Promise<any> => {
  const state = store.getState();
  const token = state.auth?.token;
  const lang = state.language?.current ?? "ar";
  const baseUrl = process.env.EXPO_PUBLIC_PROD_APIS_BASE_URL;

  const base = (baseUrl ?? "").replace(/\/+$/, "");
  const res = await fetch(`${base}/${endpoint}`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      Accept: "application/json",
      "Accept-Language": lang,
    },
    body: formData as any,
  });
  const json = await res.json();
  if (!res.ok) {
    const err: any = new Error(json?.message ?? "Upload failed");
    err.response = { data: json, status: res.status };
    throw err;
  }
  return json;
};

export const useProviderProducts = (filters = {}) =>
  useQuery({
    queryKey: ["provider-products", filters],
    queryFn: async () => {
      const { data } = await client().get("provider/products", {
        params: filters,
      });
      return data;
    },
    retry: 1,
    staleTime: 30_000,
  });

export const useToggleAvailability = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const { data } = await client().post(
        `provider/products/${id}/toggle-availability`,
        {},
      );
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["provider-products"] });
    },
  });
};

export const useUpdateStock = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      id,
      stock_quantity,
    }: {
      id: number;
      stock_quantity: number;
    }) => {
      const { data } = await client().patch(`provider/products/${id}/stock`, {
        stock_quantity,
      });
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["provider-products"] });
    },
  });
};

export const useCreateProviderProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (formData: FormData) =>
      multipartFetch("provider/products", formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["provider-products"] });
    },
  });
};

export const useUpdateProviderProduct = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, formData }: { id: number; formData: FormData }) =>
      multipartFetch(`provider/products/${id}`, formData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["provider-products"] });
    },
  });
};
export const useProviderCategories = () =>
  useQuery({
    queryKey: ["categories"],
    queryFn: async () => {
      const { data } = await client().get("categories");

      console.log("Categories API:", data);

      return data.data ?? data;
    },
    retry: 1,
    staleTime: 30000,
  });

export const useProviderProduct = (id: number) =>
  useQuery({
    queryKey: ["provider-product", id],
    queryFn: async () => {
      const { data } = await client().get(`provider/products/${id}`);
      return data.data;
    },
    enabled: !!id,
    retry: 1,
    staleTime: 30_000,
  });

export type CatalogProduct = {
  id: number;
  name: string;
  image: string;
  image_path: string;
};

export const useCatalogImages = () =>
  useQuery({
    queryKey: ["catalog-images"],
    queryFn: async () => {
      const { data } = await client().get("provider/catalog-images");
      return (data.data ?? []) as CatalogProduct[];
    },
    staleTime: 5 * 60_000,
  });
