import { verifyOTP } from "@/features/Auth/requests";
import { useMutation } from "@tanstack/react-query";

interface VerifyPayload {
  phone: string;
  otp_code: string;
  device_token?: string;
  device_type?: string;
  isProvider?: boolean;   // controls endpoint routing only
  is_provider?: boolean;  // sent in request body for backend model selection
}

const useVerify = () => {
  return useMutation({
    mutationFn: async (payload: VerifyPayload) => {
      const { data } = await verifyOTP({
        ...payload,
        providerPath: payload.isProvider ? "provider/" : "",
      });
      return data;
    },
  });
};

export default useVerify;
