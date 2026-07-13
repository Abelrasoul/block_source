import { postChatFileMessage } from "@/features/Chat/request";
import { useMutation, useQueryClient } from "@tanstack/react-query";

const usePostChatFileMessage = (roomId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: any) => {
      const res = await postChatFileMessage(roomId, request);
      return res?.data?.data ?? res?.data ?? res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({
        queryKey: ["messages", roomId],
      });
    },
  });
};
export default usePostChatFileMessage;
export { default as usePostChatFileMessage } from "./usePostChatFileMessage";
