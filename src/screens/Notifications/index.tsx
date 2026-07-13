import { DeleteGIF, NotificationsIcon } from "@/assets";
import {
  Card,
  ConfirmationModal,
  Container,
  DeleteNotificationModal,
  PaddingView,
  Skeleton,
  Text,
} from "@/comman";
import { showToast } from "@/features/toaster";
import {
  useDeleteAllNotifications,
  useDeleteNotification,
  useNotifications,
  useReadAllNotifications,
} from "@/hooks/Queries";
import { useAppDispatch } from "@/hooks/reduxHooks";
import { useIsOnline } from "@/hooks/useIsOnline";
import { useScreenStatusBar } from "@/hooks/useScreenStatusBar";
import Colors from "@/themes/colors";
import { FontAwesome6 } from "@expo/vector-icons";
import Feather from "@expo/vector-icons/Feather";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, TouchableOpacity, View } from "react-native";

const Notifications = () => {
  const { data: notifications, isPending, refetch } = useNotifications();
  const [showModal, setShowModal] = useState(false);
  const [showConfirmationModal, setShowConfirmationModal] = useState(false);
  const [selectedNotify, setSelectedNotify] = useState(0);
  const { mutate: deleteNotify } = useDeleteNotification();
  const { mutate: deleteAllNotify, isPending: deleteAllPending } =
    useDeleteAllNotifications();
  const { mutate: onReadAll } = useReadAllNotifications();
  const dispatch = useAppDispatch();
  const { t } = useTranslation();
  const router = useRouter();
  const isOnline = useIsOnline();
  useScreenStatusBar({ style: "dark" });

  const onPressMore = (id: number) => {
    setShowModal(true);
    setSelectedNotify(id);
  };

  const readAll = useCallback(() => {
    onReadAll();
  }, [onReadAll]);

  useEffect(() => {
    readAll();
  }, [notifications, readAll]);

  const onDeleteNotify = () => {
    if (selectedNotify) {
      deleteNotify(selectedNotify, {
        onSuccess: (data) => {
          setShowModal(false);
          setSelectedNotify(0);
          dispatch(showToast(data?.message));
        },
      });
    }
  };

  const onDeleteAllNotify = () => {
    deleteAllNotify(undefined, {
      onSuccess: (data: { success: boolean; message: string }) => {
        setShowConfirmationModal(false);
        dispatch(showToast(data?.message));
      },
    });
  };

  const handleRefresh = async () => {
    await refetch();
  };

  const navigate = (navigation: any) => {
    router.navigate(navigation);
  };

  const NotificationRowSkeleton = () => (
    <Card backgroundColor={Colors?.white} className="mb-3 border border-lightGray">
      <View className="flex-row items-center">
        <Skeleton width={28} height={28} rounded={14} style={{ marginEnd: 8 }} />
        <Skeleton width="60%" height={14} />
      </View>
      <View className="mt-2 ms-3">
        <Skeleton width="80%" height={12} style={{ marginBottom: 8 }} />
        <View className="flex-row items-center justify-end">
          <Skeleton width={70} height={12} />
        </View>
      </View>
    </Card>
  );

  return (
    <Container
      className={isOnline ? "mt-28" : "mt-36"}
      refreshingExternal={isPending}
      onRefresh={handleRefresh}
      noData={!notifications?.length}
    >
      <PaddingView className="mb-12">
        {isPending ? (
          <>
            <NotificationRowSkeleton />
            <NotificationRowSkeleton />
            <NotificationRowSkeleton />
            <NotificationRowSkeleton />
            <NotificationRowSkeleton />
          </>
        ) : (
          <>
            {notifications && notifications.length > 0 && (
              <Card backgroundColor={Colors.white} className="mb-4" shadow>
                <View className="flex-row items-center">
                  <Text className="flex-1">
                    {t("titles.notifications")}: {notifications.length}
                  </Text>
                  <TouchableOpacity
                    className="flex-row items-center"
                    onPress={() => setShowConfirmationModal(true)}
                  >
                    <FontAwesome
                      name="trash-o"
                      size={18}
                      color={Colors.error}
                      className="me-2"
                    />
                    <Text className="text-error mt-1">
                      {t("general.deleteAll")}
                    </Text>
                  </TouchableOpacity>
                </View>
              </Card>
            )}
            {notifications &&
              notifications?.map((notification: any, i: number) => (
                <Card
                  key={i}
                  backgroundColor={Colors?.white}
                  className="mb-3 border border-lightGray"
                  onPress={() => navigate(notification?.data?.navigation)}
                >
                  <View className="flex-row items-center">
                    <View className="bg-transpaernt p-2 rounded-3xl me-2">
                      <NotificationsIcon width={12} height={12} />
                    </View>
                    <Text type="p2" className="flex-1 text-textDarkGray">
                      {notification?.title}
                    </Text>
                    <TouchableOpacity onPress={() => onPressMore(notification.id)}>
                      <Feather
                        name="more-vertical"
                        size={24}
                        color={Colors.mainTextColor}
                      />
                    </TouchableOpacity>
                  </View>
                  <View className="mt-2 ms-3">
                    <Text type="p3" className="text-lightTextGray">
                      {notification?.body}
                    </Text>
                    <View className="flex-row items-center justify-end">
                      <FontAwesome6
                        name="clock"
                        size={13}
                        color={Colors.lightTextGray}
                        className="me-1"
                      />
                      <Text type="p5" className="text-lightTextGray mt-1">
                        {notification?.created_at}
                      </Text>
                    </View>
                  </View>
                </Card>
              ))}
          </>
        )}
      </PaddingView>
      <DeleteNotificationModal
        visible={showModal}
        onCancel={() => setShowModal(false)}
        onConfirm={onDeleteNotify}
      />
      <ConfirmationModal
        title={t("general.doYouWantToDelete")}
        description={t("general.areYouSureToDelete")}
        visible={showConfirmationModal}
        onCancel={() => setShowConfirmationModal(false)}
        onConfirm={onDeleteAllNotify}
        icon={<Image source={DeleteGIF} />}
        confirmText={t("general.confirm")}
        cancelText={t("general.cancel")}
        loader={deleteAllPending}
      />
    </Container>
  );
};

export default Notifications;
