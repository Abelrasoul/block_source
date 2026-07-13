import { useState } from "react";

const API_URL = process.env.EXPO_PUBLIC_API_URL;

type Status = "idle" | "sending" | "sent" | "verifying" | "verified" | "error";

export function useOTP() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  const sendOTP = async (phone: string) => {
    setStatus("sending");
    setError(null);
    try {
      const res = await fetch(`${API_URL}/auth/send-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStatus("sent");
    } catch (e: any) {
      setError(e.message ?? "Failed to send OTP");
      setStatus("error");
    }
  };

  const verifyOTP = async (phone: string, otp_code: string) => {
    setStatus("verifying");
    setError(null);
    try {
      const res = await fetch(`${API_URL}/auth/verify-otp`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, otp_code }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setStatus("verified");
    } catch (e: any) {
      setError(e.message ?? "Verification failed");
      setStatus("error");
    }
  };

  const reset = () => {
    setStatus("idle");
    setError(null);
  };

  return { status, error, sendOTP, verifyOTP, reset };
}
