import {
  deleteAllNotifications,
  deleteNotification,
  getNotifications,
  getUnreadNotificationsCount,
  postReadAllNotifications,
  postToggleNotifications
} from "@/features/General/requests";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

const useNotifications = () => {
  return useQuery({
    queryKey: ["notifications"],
    queryFn: async () => {
      const res = await getNotifications();
      return res?.data?.data ?? res?.data ?? res;
    },
  });
};

const useUnreadNotificationsCounter = (isAuthed: boolean) => {
  return useQuery({
    queryKey: ["unreadNotificationsCounter"],
    queryFn: async () => {
      const res = await getUnreadNotificationsCount();
      return res?.data?.data?.unread_count;
    },
    enabled: isAuthed
  });
};

const useReadAllNotifications = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const res = await postReadAllNotifications();
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["unreadNotificationsCounter"] });
    },
  });
};

const useDeleteNotification = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: number) => {
      const res = await deleteNotification(id);
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};

const useDeleteAllNotifications = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async () => {
      const res = await deleteAllNotifications();
      return res.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["notifications"] });
    },
  });
};

const useToggileNotifications = () => {
  return useMutation({
    mutationFn: async () => {
      const res = await postToggleNotifications();
      return res.data;
    }
  });
};

export {
  useDeleteAllNotifications,
  useDeleteNotification,
  useNotifications,
  useReadAllNotifications,
  useToggileNotifications,
  useUnreadNotificationsCounter
};

