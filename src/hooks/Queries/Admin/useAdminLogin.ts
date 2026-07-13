import { client } from "@/core/ClientConnection";
import { login } from "@/features/Auth";
import { useAppDispatch } from "@/hooks/reduxHooks";
import { useMutation } from "@tanstack/react-query";

export const useAdminLogin = () => {
  const dispatch = useAppDispatch();

  return useMutation({
    mutationFn: async ({
      email,
      password,
    }: {
      email: string;
      password: string;
    }) => {
      const { data } = await client().post("admin/auth/login", { email, password });
      return data;
    },
    onSuccess: (data) => {
      const { token, user } = data?.data ?? {};
      if (token && user) {
        dispatch(login({ token, user }));
      }
    },
  });
};
