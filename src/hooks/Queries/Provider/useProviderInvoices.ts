import { client } from "@/core/ClientConnection";
import { store } from "@/core/store";
import { useMutation, useQuery } from "@tanstack/react-query";

/**
 * Provider invoices — one per delivered order (for this provider) with a
 * generated invoice PDF.
 */
export const useProviderInvoices = () =>
  useQuery({
    queryKey: ["provider-invoices"],
    staleTime: 60_000,
    queryFn: async () => {
      const { data } = await client().get("provider/orders/invoices");
      const raw = data?.data ?? data;
      return Array.isArray(raw) ? raw : (raw?.data ?? []);
    },
  });

/**
 * Submit a provider invoice image for a completed (delivered) order.
 * Sends multipart/form-data with `invoice_image` file to the backend.
 */
export const useSubmitProviderInvoice = () =>
  useMutation({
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
        name: fileName ?? `invoice.${ext}`,
        type: mimeType,
      } as any);

      // Use fetch directly — React Native's fetch sets the correct
      // multipart/form-data; boundary=... header automatically when
      // given a FormData body. The axios Client instance always injects
      // Content-Type: application/json which, when overridden with
      // multipart/form-data manually, arrives without the boundary and
      // causes PHP to fail the upload.
      const base = (baseUrl ?? "").replace(/\/+$/, "");
      const res = await fetch(
        `${base}/provider/orders/${orderId}/submit-invoice`,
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
  });
