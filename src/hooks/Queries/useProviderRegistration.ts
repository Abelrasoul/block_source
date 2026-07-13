import {
  registerProvider,
  resendProviderRegistrationOtp,
  verifyProviderRegistrationOtp,
} from "@/features/Auth/requests";
import { useMutation } from "@tanstack/react-query";

const useRegisterProvider = () => {
  return useMutation({
    mutationFn: async (formData: FormData) => {
      const { data } = await registerProvider(formData);
      return data;
    },
  });
};

const useVerifyRegistrationOtp = () => {
  return useMutation({
    mutationFn: async (payload: { phone: string; otp_code: string }) => {
      const { data } = await verifyProviderRegistrationOtp(payload);
      return data;
    },
  });
};

const useResendRegistrationOtp = () => {
  return useMutation({
    mutationFn: async (phone: string) => {
      const { data } = await resendProviderRegistrationOtp(phone);
      return data;
    },
  });
};

export { useRegisterProvider, useResendRegistrationOtp, useVerifyRegistrationOtp };
