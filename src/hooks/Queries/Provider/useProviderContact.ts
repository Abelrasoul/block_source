import { client } from "@/core/ClientConnection";
import { useMutation } from "@tanstack/react-query";

/**
 * Provider "contact us" / support submission.
 *
 *   POST provider/contact   (multipart/form-data: support_type, subject, message, attachment?)
 *
 * Mirrors Abdo's useProviderContact but inlines the request (our hook pattern —
 * see useProviderWallet / useProviderSettlements) instead of routing through a
 * features/requests layer.
 */
const useProviderContact = () =>
  useMutation({
    mutationFn: (data: FormData) =>
      client().post("provider/contact", data, {
        headers: { "Content-Type": "multipart/form-data" },
      }),
  });

// Named alias so call sites can import either name.
export const useSendContact = useProviderContact;

export default useProviderContact;
