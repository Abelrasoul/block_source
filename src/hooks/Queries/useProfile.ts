import {
  changeEmail,
  changePhone,
  confirmEmailChange,
  confirmPhone,
  deleteProfile,
  postLogout,
  resendEmailOtp,
  resendOTP,
  updateProfile
} from '@/features/Auth/requests';
import { useMutation } from '@tanstack/react-query';

const useUpdateProfile = () => {
  return useMutation({
    mutationFn: async (payload: any) => {
      const { data } = await updateProfile(payload)
      return data;
    },
  });
};

const useChangePhone = () => {
  return useMutation({
    mutationFn: async (phone: string) => {
      const { data } = await changePhone(phone)
      return data;
    },
  });
};

const usePhoneConfirmation = () => {
  return useMutation({
    mutationFn: async (otp: string) => {
      const { data } = await confirmPhone(otp)
      return data;
    },
  });
};

const useResendOtp = () => {
  return useMutation({
    mutationFn: async () => {
      const { data } = await resendOTP()
      return data;
    },
  });
};

const useChangeEmail = () => {
  return useMutation({
    mutationFn: async (email: string) => {
      const { data } = await changeEmail(email)
      return data;
    },
  });
};

const useConfirmEmailChange = () => {
  return useMutation({
    mutationFn: async (email_otp_code: string) => {
      const { data } = await confirmEmailChange(email_otp_code)
      return data;
    },
  });
};

const useResendEmailOtp = () => {
  return useMutation({
    mutationFn: async () => {
      const { data } = await resendEmailOtp()
      return data;
    },
  });
};

const useDeleteProfile = () => {
  return useMutation({
    mutationFn: async () => {
      const { data } = await deleteProfile()
      return data;
    },
  });
};

const useLogout = (token: string) => {
  return useMutation({
    mutationFn: async () => {
      const { data } = await postLogout(token)
      return data;
    },
  });
};

export {
  useChangeEmail,
  useChangePhone,
  useConfirmEmailChange,
  useDeleteProfile,
  useLogout,
  usePhoneConfirmation,
  useResendEmailOtp,
  useResendOtp,
  useUpdateProfile
};

