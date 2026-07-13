import { client } from "@/core/ClientConnection";
import {
  POST_CHANGE_EMAIL,
  POST_CHANGE_PHONE,
  POST_CONFIRM_EMAIL_CHANGE,
  POST_CONFIRM_PHONE,
  POST_LOGOUT,
  POST_PROFILE,
  POST_PROVIDER_REGISTER,
  POST_PROVIDER_RESEND_REGISTRATION_OTP,
  POST_PROVIDER_VERIFY_REGISTRATION_OTP,
  POST_RESEND_EMAIL_OTP,
  POST_RESEND_OTP,
  POST_SEND_OTP,
  POST_VERIFY_OTP,
} from "../APIs";

const sendOTP = async ({
  phone,
  providerPath,
}: {
  phone: string;
  providerPath: string;
}) => await client().post(`${providerPath}${POST_SEND_OTP}`, { phone });

const postLogout = async (token: string) =>
  await client().post(POST_LOGOUT, { device_token: token });

const verifyOTP = async ({
  phone,
  otp_code,
  device_token,
  device_type,
  is_provider,
  providerPath,
}: {
  phone: string;
  otp_code: string;
  device_token?: string;
  device_type?: string;
  is_provider?: boolean;
  providerPath: string;
}) =>
  await client().post(`${providerPath}${POST_VERIFY_OTP}`, {
    phone,
    otp_code,
    device_token,
    device_type,
    is_provider,
  });


  // await client().post(`${providerPath}${POST_VERIFY_OTP}`, {
  //   phone,
  //   otp_code: otp_code, // ← rename to code
  //   device_token,
  //   device_type,
  // });

const updateProfile = async (request: any) =>
  await client().post(POST_PROFILE, request, {
    headers: {
      "Content-Type": "multipart/form-data",
      Accept: "multipart/form-data",
    },
  });

const deleteProfile = async () => await client().delete(POST_PROFILE);

const changePhone = async (phone: string) =>
  await client().post(POST_CHANGE_PHONE, { phone });

const confirmPhone = async (otp_code: string) =>
  await client().post(POST_CONFIRM_PHONE, { otp_code });

const resendOTP = async () => await client().post(POST_RESEND_OTP, {});

const changeEmail = async (email: string) =>
  await client().post(POST_CHANGE_EMAIL, { email });

const confirmEmailChange = async (email_otp_code: string) =>
  await client().post(POST_CONFIRM_EMAIL_CHANGE, { email_otp_code });

const resendEmailOtp = async () =>
  await client().post(POST_RESEND_EMAIL_OTP, {});

const registerProvider = async (formData: FormData) =>
  await client().post(POST_PROVIDER_REGISTER, formData, {
    headers: {
      "Content-Type": "multipart/form-data",
      Accept: "multipart/form-data",
    },
  });

const verifyProviderRegistrationOtp = async (payload: {
  phone: string;
  otp_code: string;
}) => await client().post(POST_PROVIDER_VERIFY_REGISTRATION_OTP, payload);

const resendProviderRegistrationOtp = async (phone: string) =>
  await client().post(POST_PROVIDER_RESEND_REGISTRATION_OTP, { phone });

export {
  changeEmail,
  changePhone,
  confirmEmailChange,
  confirmPhone,
  deleteProfile,
  postLogout,
  registerProvider,
  resendEmailOtp,
  resendOTP,
  resendProviderRegistrationOtp,
  sendOTP,
  updateProfile,
  verifyOTP,
  verifyProviderRegistrationOtp
};

