import { sendOTP } from "@/features/Auth/requests";
import { useMutation } from "@tanstack/react-query";

const useLogin = () => {
  return useMutation({
    mutationFn: async (payload: { phone: string; isProvider: boolean }) => {
      const { data } = await sendOTP({
        ...payload,
        providerPath: payload.isProvider ? "provider/" : "",
      });
      return data;
    },
  });
};

export default useLogin;
