import { client } from "@/core/ClientConnection";
import { useMutation } from "@tanstack/react-query";

export const useChangeProviderEmail = () =>
  useMutation({
    mutationFn: async (email: string) => {
      const { data } = await client().post("provider/settings/change-email", { email });
      return data?.data ?? data;
    },
  });

export const useConfirmProviderEmail = () =>
  useMutation({
    mutationFn: async ({ email, otp_code }: { email: string; otp_code: string }) => {
      const { data } = await client().post("provider/settings/confirm-new-email", { email, otp_code });
      return data?.data ?? data;
    },
  });

export const useResendProviderEmailOtp = () =>
  useMutation({
    mutationFn: async (email: string) => {
      const { data } = await client().post("provider/settings/resend-email-otp", { email });
      return data?.data ?? data;
    },
  });
