import {
  ARIcon,
  DeleteIcon,
  ENIcon,
  LanguageIcon,
  LanguageSkillIcon,
  LeftArrowIcon,
  NotificationsIcon,
  UserIcon,
  WarnningIcon,
} from "@/assets";
import {
  Card,
  ConfirmationModal,
  PaddingView,
  Text,
  UpdatingEmailModal,
  UpdatingPhoneModal,
} from "@/comman";
import { updateProfileAction } from "@/features/Auth/actions";
import { changeLanguage } from "@/features/General/languageSlice";
import { showToast } from "@/features/toaster";
import {
  useChangePhone,
  useDeleteProfile,
  useToggileNotifications,
} from "@/hooks/Queries";
import { useAppDispatch, useAppSelector } from "@/hooks/reduxHooks";
import { useIsOnline } from "@/hooks/useIsOnline";
import { useScreenStatusBar } from "@/hooks/useScreenStatusBar";
import { useSessionLogout } from "@/hooks/useSessionLogout";
import Colors from "@/themes/colors";
import { SCREENS_PATHS } from "@/utils/screensPaths";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { I18nManager, Switch, TouchableOpacity, View } from "react-native";

const Settings = () => {
  const router = useRouter();
  const { t } = useTranslation();
  const [isModalVisible, setIsModalVisible] = useState(false);
  const [isUpdatingModalVisible, setIsUpdatingModalVisible] = useState(false);
  const [isUpdatingEmailModalVisible, setIsUpdatingEmailModalVisible] =
    useState(false);
  const [isDeleteProfileModalVisible, setIsisDeleteProfileModalVisible] =
    useState(false);
  const dispatch = useAppDispatch();
  const { clearSession } = useSessionLogout();
  const language = useAppSelector((state) => state?.language?.current);
  const { user } = useAppSelector((state) => state?.auth);
  const [enableNotifications, setEnableNotifications] = useState(
    user?.notifications_enabled,
  );
  const [phoneNumber, setPhoneNumber] = useState(user?.phone);
  // `useState(user?.phone)` only captures the value at mount — without this,
  // the edit-phone modal keeps showing the number from before the OTP flow
  // confirmed a change, since Redux's `user.phone` update never reaches this
  // local state on its own.
  useEffect(() => {
    setPhoneNumber(user?.phone);
  }, [user?.phone]);
  const rtl = I18nManager?.isRTL || language === "ar";
  const { mutate: toggleNotifications, isPending: isToggling } =
    useToggileNotifications();
  const { mutate: deleteProfile, isPending } = useDeleteProfile();
  const { mutate: updatePhoneNumber, isPending: isUpdatingpending } =
    useChangePhone();
  const isOnline = useIsOnline();
  useScreenStatusBar({ style: "dark" });

  const onToggleNotifications = useCallback(() => {
    const current = user?.notifications_enabled;
    const nextEnabled = !current;

    setEnableNotifications(nextEnabled);

    toggleNotifications(undefined, {
      onSuccess: (data) => {
        const optimisticUser = {
          ...user,
          notifications_enabled: nextEnabled,
        } as typeof user;
        dispatch(updateProfileAction(optimisticUser));
        dispatch(showToast(data?.message));
      },
    });
  }, [dispatch, toggleNotifications, user]);

  const onDeleteAccount = () => {
    deleteProfile(undefined, {
      onSuccess: async (data) => {
        dispatch(showToast(data?.message));
        setIsisDeleteProfileModalVisible(false);
        await clearSession();
        router.replace(SCREENS_PATHS.AUTH.LOGIN);
      },
      onError: (error: any) => {
        setIsisDeleteProfileModalVisible(false);
        dispatch(
          showToast(error?.response?.data?.message ?? t("general.error")),
        );
      },
    });
  };

  const onUpdatePhoneNumber = () => {
    // The generic profile-update endpoint silently ignores `phone` — a phone
    // change has to go through this dedicated change/confirm OTP flow, same
    // as email (see profile/phone/change + profile/phone/confirm).
    updatePhoneNumber(phoneNumber ?? "", {
      onSuccess: (data) => {
        setIsUpdatingModalVisible(false);
        router.navigate({
          pathname: SCREENS_PATHS.APP.PHONECONFIRMATION,
          params: {
            phone: phoneNumber,
            verificationType: "update_phone",
          },
        });
        dispatch(showToast(data?.message));
      },
      onError: (error: any) =>
        dispatch(
          showToast(error?.response?.data?.message ?? t("general.error")),
        ),
    });
  };

  const onEmailChanged = (email: string) => {
    setIsUpdatingEmailModalVisible(false);
    if (user) dispatch(updateProfileAction({ ...user, email }));
    dispatch(showToast(t("emailChange.verified")));
  };

  return (
    <PaddingView
      className={`flex-1 direction-rtl ${isOnline ? "mt-[120]" : "mt-[140]"}`}
    >
      <Card backgroundColor={Colors.background} className="flex-row mb-4">
        <View className="flex-row items-center">
          <View className="w-10 h-10 items-center justify-center rounded-full bg-background">
            <LanguageIcon />
          </View>
          <Text type="p3" className="flex-1 mx-4">
            {t("settings.language")}
          </Text>
          <TouchableOpacity
            onPress={() => setIsModalVisible(true)}
            className="flex-row items-center"
          >
            <Text type="p4" className="me-2">
              {language === "ar" ? "English" : "العربية"}
            </Text>
            {language === "ar" ? <ENIcon /> : <ARIcon />}
          </TouchableOpacity>
        </View>
      </Card>

      <Card backgroundColor={Colors.background} className="flex-row mb-4">
        <View className="flex-row items-center">
          <View className="w-10 h-10 items-center justify-center rounded-full bg-secondary">
            <NotificationsIcon width={18} />
          </View>
          <Text type="p3" className="flex-1 mx-4">
            {t("settings.notifications")}
          </Text>
          <Switch
            value={enableNotifications}
            onValueChange={onToggleNotifications}
            disabled={isToggling}
            trackColor={{
              false: "#cc6c5270",
              true: Colors?.tabsHeaderBackground,
            }}
            thumbColor={
              user?.notifications_enabled ? Colors?.secondary : "#284936"
            }
          />
        </View>
      </Card>

      <Card
        backgroundColor={Colors.background}
        className="flex-row mb-4"
        onPress={() => router.navigate(SCREENS_PATHS.APP.PROFILE)}
      >
        <View className="flex-row items-center">
          <View className="w-10 h-10 items-center justify-center rounded-full bg-secondary">
            <UserIcon />
          </View>
          <Text type="p3" className="flex-1 mx-4">
            {t("settings.editProfile")}
          </Text>
          <LeftArrowIcon
            style={{ transform: [{ rotate: rtl ? "0deg" : "180deg" }] }}
          />
        </View>
      </Card>

      <Card
        onPress={() => setIsUpdatingModalVisible(true)}
        backgroundColor={Colors.background}
        className="flex-row mb-4"
      >
        <View className="flex-row items-center">
          <View className="w-10 h-10 items-center justify-center rounded-full bg-secondary">
            <LanguageSkillIcon />
          </View>
          <Text type="p3" className="flex-1 mx-4">
            {t("settings.editPhoneNumber")}
          </Text>
          <LeftArrowIcon
            style={{ transform: [{ rotate: rtl ? "0deg" : "180deg" }] }}
          />
        </View>
      </Card>

      <Card
        onPress={() => setIsUpdatingEmailModalVisible(true)}
        backgroundColor={Colors.background}
        className="flex-row mb-4"
      >
        <View className="flex-row items-center">
          <View className="w-10 h-10 items-center justify-center rounded-full bg-secondary">
            <Ionicons name="mail-outline" size={18} color={Colors.white} />
          </View>
          <Text type="p3" className="flex-1 mx-4">
            {t("settings.editEmail")}
          </Text>
          <LeftArrowIcon
            style={{ transform: [{ rotate: rtl ? "0deg" : "180deg" }] }}
          />
        </View>
      </Card>
      <Card
        onPress={() => setIsisDeleteProfileModalVisible(true)}
        backgroundColor={Colors.background}
        className="flex-row mb-4"
      >
        <View className="flex-row items-center">
          <View className="w-10 h-10 items-center justify-center rounded-full bg-secondary">
            <DeleteIcon />
          </View>
          <Text type="p3" className="flex-1 mx-4">
            {t("settings.deleteAccount")}
          </Text>
          <LeftArrowIcon
            style={{ transform: [{ rotate: rtl ? "0deg" : "180deg" }] }}
          />
        </View>
      </Card>

      <ConfirmationModal
        visible={isModalVisible}
        icon={<WarnningIcon />}
        title={t("settings.confirmationTitle")}
        description={t("settings.confirmationBody")}
        confirmText={t("general.confirm")}
        cancelText={t("general.cancel")}
        onConfirm={() => {
          setIsModalVisible(false);
          dispatch(changeLanguage(language === "ar" ? "en" : "ar"));
        }}
        onCancel={() => setIsModalVisible(false)}
      />

      <ConfirmationModal
        visible={isDeleteProfileModalVisible}
        icon={<WarnningIcon />}
        title={t("settings.confirmationDeleteProfileTitle")}
        description={t("settings.confirmationDeleteProfileBody")}
        confirmText={t("general.confirm")}
        cancelText={t("general.cancel")}
        onConfirm={onDeleteAccount}
        onCancel={() => setIsisDeleteProfileModalVisible(false)}
        loader={isPending}
      />

      <UpdatingPhoneModal
        visible={isUpdatingModalVisible}
        onConfirm={onUpdatePhoneNumber}
        onCancel={() => setIsUpdatingModalVisible(false)}
        value={phoneNumber}
        onTextChange={setPhoneNumber}
        loader={isUpdatingpending}
      />

      <UpdatingEmailModal
        visible={isUpdatingEmailModalVisible}
        onCancel={() => setIsUpdatingEmailModalVisible(false)}
        onSuccess={onEmailChanged}
      />
    </PaddingView>
  );
};

export default Settings;
