import {
  getMessages,
  postChatFileMessage,
  postChatImageMessage,
  postChatLocationMessage,
  postChatMessage,
} from "@/features/Chat/request";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const useGetMessages = (roomId: number) => {
  return useQuery({
    queryKey: ["messages", roomId],
    queryFn: async () => {
      const res = await getMessages(roomId);
      return res?.data?.data ?? res?.data ?? res;
    },

    refetchInterval: 3000,
  });
};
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
const usePostChatMessage = (roomId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: any) => {
      const res = await postChatMessage(roomId, data);
      return res?.data?.data ?? res?.data ?? res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages", roomId] });
    },
  });
};

const usePostChatImageMessage = (roomId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: any) => {
      const res = await postChatImageMessage(roomId, request);
      return res?.data?.data ?? res?.data ?? res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages", roomId] });
    },
  });
};

const usePostChatLocation = (roomId: number) => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (request: any) => {
      const res = await postChatLocationMessage(roomId, request);
      return res?.data?.data ?? res?.data ?? res;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["messages", roomId] });
    },
  });
};

export {
  useGetMessages,
  usePostChatFileMessage,
  usePostChatImageMessage,
  usePostChatLocation,
  usePostChatMessage
};

