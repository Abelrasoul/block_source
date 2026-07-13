import { client } from "@/core/ClientConnection";
import { useMutation } from "@tanstack/react-query";

/**
 * Provider phone-number change flow (OTP based) — 3 steps:
 *
 *   Step 1: POST provider/settings/change-phone          body: { new_phone }  → sends OTP to CURRENT phone
 *   Step 2: POST provider/settings/confirm-current-phone body: { otp }        → verifies current, sends OTP to NEW phone
 *   Step 3: POST provider/settings/confirm-new-phone     body: { otp }        → verifies new phone, commits change
 *           POST provider/settings/resend-otp            body: {}             → context-aware resend (backend decides which phone)
 *
 * On a successful Step 3 the caller should patch the Redux user state
 * (authSlice `updateUser`) with the new phone.
 */

// Step 1: submit new phone number → OTP sent to current phone
export const useChangeProviderPhone = () =>
  useMutation({
    mutationFn: async (new_phone: string) => {
      const { data } = await client().post("provider/settings/change-phone", {
        new_phone,
      });
      return data?.data ?? data;
    },
  });

// Step 2: verify current phone OTP → OTP sent to new phone
export const useConfirmCurrentProviderPhone = () =>
  useMutation({
    mutationFn: async (otp: string) => {
      const { data } = await client().post(
        "provider/settings/confirm-current-phone",
        { otp },
      );
      return data?.data ?? data;
    },
  });

// Step 3: verify new phone OTP → phone change committed
export const useConfirmProviderPhone = () =>
  useMutation({
    mutationFn: async (otp: string) => {
      const { data } = await client().post(
        "provider/settings/confirm-new-phone",
        { otp },
      );
      return data?.data ?? data;
    },
  });

// Resend OTP — backend is context-aware (resends to current or new phone based on session step)
export const useResendProviderPhoneOtp = () =>
  useMutation({
    mutationFn: async () => {
      const { data } = await client().post("provider/settings/resend-otp", {});
      return data?.data ?? data;
    },
  });
