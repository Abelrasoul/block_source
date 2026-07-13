import { client } from "@/core/ClientConnection";
import { useMutation, useQueryClient } from "@tanstack/react-query";

/**
 * Provider settings mutations.
 *
 * - useUpdateProviderProfile: POST provider/settings/update
 *     Accepts a plain object (JSON) of changed fields, OR a FormData instance
 *     when a new logo image is included (multipart). Invalidates ["provider-me"]
 *     so the dashboard / settings header reflect the change immediately.
 *     NOTE: the live backend rejects PUT here with 405 — it expects POST
 *     (also the correct verb for multipart logo uploads in Laravel).
 * - useToggleProviderNotifications: POST provider/settings/toggle-notifications
 *     body: { type: "push" | "email" | "sms"; enabled: boolean }
 *     NOTE: backend rejects PUT with 405; verified POST → 401 (route accepts it).
 */

export const useUpdateProviderProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: Record<string, any> | FormData) => {
      const isFormData =
        typeof FormData !== "undefined" && payload instanceof FormData;
      const { data } = await client().post(
        "provider/settings/update",
        payload as object,
        isFormData
          ? { headers: { "Content-Type": "multipart/form-data" } }
          : {},
      );
      return data?.data ?? data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["provider-me"] });
    },
  });
};

export type NotificationType = "push" | "email" | "sms";

export const useToggleProviderNotifications = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (body: { type: NotificationType; enabled: boolean }) => {
      const { data } = await client().post(
        "provider/settings/toggle-notifications",
        body,
      );
      return data?.data ?? data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["provider-me"] });
    },
  });
};
