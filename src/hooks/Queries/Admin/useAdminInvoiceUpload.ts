import { store } from "@/core/store";
import { useMutation, useQueryClient } from "@tanstack/react-query";

export const useAdminInvoiceUpload = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      orderId,
      imageUri,
      mimeType,
      fileName,
    }: {
      orderId: number;
      imageUri: string;
      mimeType: string;
      fileName?: string;
    }) => {
      const state = store.getState();
      const token = state.auth?.token;
      const lang = state.language?.current ?? "ar";
      const baseUrl = process.env.EXPO_PUBLIC_PROD_APIS_BASE_URL;

      const ext = mimeType === "application/pdf" ? "pdf" : (mimeType.split("/")[1] ?? "jpeg");
      const fd = new FormData();
      fd.append("invoice_image", {
        uri: imageUri,
        name: fileName ?? `document.${ext}`,
        type: mimeType,
      } as any);

      const base = (baseUrl ?? "").replace(/\/+$/, "");
      const res = await fetch(
        `${base}/admin/orders/${orderId}/upload-document`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
            "Accept-Language": lang,
          },
          body: fd as any,
        },
      );

      const json = await res.json();
      if (!res.ok) {
        const err: any = new Error(json?.message ?? "Upload failed");
        err.response = { data: json, status: res.status };
        throw err;
      }
      return json;
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["admin-orders"] });
      queryClient.invalidateQueries({ queryKey: ["admin-order-details", variables.orderId] });
    },
  });
};
