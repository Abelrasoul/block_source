import {
  DefaultAvatarImage,
  HeaderBGImage,
  LogoutIcon,
  LogoutModalIcon,
  NotificationsIcon,
} from "@/assets";
import SearchInput from "@/components/SearchInput";
import { useLogout, useUnreadNotificationsCounter } from "@/hooks/Queries";
import { useAppSelector } from "@/hooks/reduxHooks";
import { useSessionLogout } from "@/hooks/useSessionLogout";
import Colors from "@/themes/colors";
import { SCREENS, SCREENS_PATHS } from "@/utils/screensPaths";
import { Ionicons } from "@expo/vector-icons";
import { BottomTabHeaderProps } from "@react-navigation/bottom-tabs";
import { NativeStackHeaderProps } from "@react-navigation/native-stack";
import { useRouter } from "expo-router";
import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Image, ImageBackground, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import BackButton from "../BackButton";
import BrandIcon from "../BrandIcon";
import ConfirmationModal from "../ConfirmationModal";
import Pressable from "../Pressable";
import Text from "../Text";
type HeaderProps = NativeStackHeaderProps | BottomTabHeaderProps;

type HeaderAdditionalProps = HeaderProps & {
  type?: "tabs" | "stack";
  // Explicitly which app section mounted this header — NOT inferred from the
  // logged-in user's role. `user.userType` reflects whichever identity last
  // logged in and persists globally, so a provider account browsing customer
  // routes (nothing currently blocks that) would otherwise still see the
  // provider-only action icons on customer screens.
  isProvider?: boolean;
};

const { HOME, FACTORY, MORE, CART } = SCREENS;

const Header: React.FC<HeaderAdditionalProps> = (props) => {
  const title = props.options.title ?? props.route.name;
  const { name } = props.route;
  const { isProvider } = props;
  const router = useRouter();
  const { t } = useTranslation();
  const { clearSession } = useSessionLogout();
  const RoundedHeaderScreen: string[] = [HOME, MORE, CART];
  const ImageBGHeaderScreens: string[] = [FACTORY];
  const { user, isAuthed, token } = useAppSelector((state) => state.auth);
  const userType = user?.userType;
  const { data: unreadNotifyCounter } = useUnreadNotificationsCounter(isAuthed);
  const [showModal, setShowModal] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [avatarLoadFailed, setAvatarLoadFailed] = useState(false);
  const insets = useSafeAreaInsets();
  const { mutate: logoutMutation, isPending: isLoggingOut } = useLogout(
    token ?? "",
  );
  // One fixed content height for every header type (excluding the safe-area
  // top inset, which is added separately via `insets.top`) so navigating
  // between any two screens never causes the header to visibly jump in
  // height — it used to vary by platform and by network connectivity.
  const HEADER_CONTENT_HEIGHT = "h-[100]";
  const tabsHeaderClassName = `bg-tabsHeaderBackground1 px-3 mb-2 ${HEADER_CONTENT_HEIGHT} border border-lightGray elevation-5 rounded-bl-3xl rounded-br-3xl`;
  const stackHeaderClassName = `${HEADER_CONTENT_HEIGHT} items-center bg-background`;

  const onLogout = async () => {
    const targetPath =
      userType === "user"
        ? SCREENS_PATHS.AUTH.LOGIN
        : (SCREENS_PATHS.PROVIDER.LOGIN as any);

    // Notify the backend, but tear down the local session regardless of the
    // result (onSettled) so logout always works — even offline or on error.
    logoutMutation(undefined, {
      onSettled: async () => {
        await clearSession();
        setShowModal(false);
        router.replace(targetPath);
      },
    });
  };

  const renderLogoutModal = () => (
    <ConfirmationModal
      visible={showModal}
      onCancel={() => setShowModal(false)}
      onConfirm={onLogout}
      title={t("general.confirmLogout")}
      description={t("general.confirmLogoutMessage")}
      icon={<LogoutModalIcon />}
      confirmText={t("general.confirm")}
      cancelText={t("general.cancel")}
      loader={isLoggingOut}
    />
  );

  const screenActions = () => {
    switch (title) {
      case HOME:
        return (
          <View className="flex-row width-full items-center">
            {/* 🔍 SEARCH */}

            <SearchInput inNavbar onFocusChange={setIsSearchOpen} />

            {/* 🔔 NOTIFICATION */}
            <View>
              <Pressable
                onPress={() => router.navigate(SCREENS_PATHS.APP.NOTIFICATIONS)}
                style={{
                  width: 40,
                  height: 40,
                  backgroundColor: Colors.transparent,

                  alignItems: "center",
                  justifyContent: "center",
                  borderColor: Colors.transparent,
                }}
                className=" items-center justify-center"
              >
                <Ionicons
                  name="notifications-outline"
                  size={25}
                  color={Colors.darkGray} // 👈 اللون هنا يشتغل مباشرة
                />
                {isAuthed && unreadNotifyCounter ? (
                  <View className="bg-notificationCounterBG absolute z-10 -top-2 -right-2 w-5 h-5 rounded-full items-center justify-center">
                    <Text className="text-white text-center">
                      {unreadNotifyCounter}
                    </Text>
                  </View>
                ) : null}
              </Pressable>
            </View>
          </View>
        );
      case MORE:
        return (
          <View className="absolute right-6 top-0 flex-row items-center">
            <Pressable
              onPress={() =>
                isAuthed
                  ? router.navigate(SCREENS_PATHS.APP.SETTINGS)
                  : router.navigate(SCREENS_PATHS.AUTH.LOGIN)
              }
              backgroundColor={Colors.transparent}
              className="p-1 w-17 h-17 mb-7 me-5 items-center justify-center"
              rounded={50}
            >
              <Ionicons
                name="settings-outline"
                size={25}
                color={Colors.darkGray} // 👈 اللون هنا يشتغل مباشرة
              />
            </Pressable>
            <Pressable
              onPress={() =>
                isAuthed
                  ? setShowModal(true)
                  : router.navigate(SCREENS_PATHS.AUTH.LOGIN)
              }
              backgroundColor={Colors.transparent}
              className="p-1 w-17 h-17 mb-7 items-center justify-center"
              rounded={50}
            >
              <Ionicons
                name="log-out-outline"
                size={30}
                color={Colors.darkGray} // 👈 اللون هنا يشتغل مباشرة
              />
            </Pressable>
          </View>
        );
      default:
        return null;
    }
  };

  const regularHeader = () => (
    <View
      style={{ paddingTop: insets.top }}
      className="w-full bg-background shadow"
    >
      <View className={`flex-row w-full px-0  ${stackHeaderClassName}`}>
      {name !== "index" && (
        <View className="absolute left-2 z-10 inset-y-0 justify-center">
          <BackButton iconColor={Colors.darkGray} />
        </View>
      )}
      <View className="flex-1">
        <Text type="h3" className={`text-center`}>
          {t(`titles.${title}`)}
        </Text>
      </View>
      {isProvider && (
        <View className="flex-row items-center absolute right-6 z-10 inset-y-0 justify-center">
          <View className="me-2">
            <BrandIcon inline size={22} />
          </View>
          <Pressable
            onPress={() =>
              router.push(SCREENS_PATHS.PROVIDER.NOTIFICATIONS as any)
            }
            backgroundColor={Colors.notificationBTNBackground1}
            className="p-2 w-10 h-10 ms-2 items-center justify-center"
            rounded={50}
          >
            {isAuthed && unreadNotifyCounter ? (
              <View className="bg-notificationCounterBG absolute z-10 -top-[11] -right-[11] w-5 h-5 rounded-full items-center justify-center">
                <Text className="text-white text-center">
                  {unreadNotifyCounter > 9 ? "9+" : unreadNotifyCounter}
                </Text>
              </View>
            ) : null}
            <NotificationsIcon width={18} />
          </Pressable>
          <Pressable
            onPress={() => setShowModal(true)}
            backgroundColor={Colors.notificationBTNBackground1}
            className="p-2 w-10 h-10 ms-2 items-center justify-center"
            rounded={50}
          >
            <LogoutIcon width={18} />
          </Pressable>
        </View>
      )}
      {renderLogoutModal()}
      </View>
    </View>
  );

  const roundedHeader = () => (
    <View
      className="w-full bg-tabsHeaderBackground1 px-3 mb-2 border border-lightGray elevation-5 rounded-bl-3xl rounded-br-3xl"
      style={{ paddingTop: insets.top }}
    >
      <View
        className={`flex-row w-full items-center px-4 py-2
        ${title === "cart" ? "justify-center" : "justify-between"}
        p-5`}
      >
      {title === "home" && (
        <Pressable
          onPress={() =>
            router.navigate(
              isAuthed
                ? SCREENS_PATHS?.APP?.PROFILE
                : SCREENS_PATHS?.AUTH?.LOGIN,
            )
          }
          backgroundColor="transparent"
        >
          <Image
            source={
              user?.avatar && !avatarLoadFailed
                ? { uri: user.avatar }
                : DefaultAvatarImage
            }
            onError={() => setAvatarLoadFailed(true)}
            className="w-14 h-14 rounded-full"
          />
          <View className="mx-2">
            <Text
              type="p6"
              className={`${user?.name ? Colors.darkBackBG : "text-yellow-400"}`}
            >
              {user?.name ?? `${t("home.welcome")}✨`}
            </Text>
            {user?.id != null && (
              <Text type="p9" className="text-lightTextGray">
                ID:{String(user.id).padStart(7, "0")}
              </Text>
            )}
          </View>
        </Pressable>
      )}
      {title !== "home" && (
        <View className="flex-1">
          <Text type="h3" className="text-gray-800 text-center align-center">
            {t(`titles.${title}`)}
          </Text>
        </View>
      )}

      {title === "home" && <BrandIcon size={35} />}

      {screenActions()}

      {renderLogoutModal()}
      </View>
    </View>
  );

  const imageBGHeader = () => (
    <View
      className="flex-row w-full items-center justify-between overflow-hidden bg-tabsHeaderBackground1 px-3 mb-2 h-[200] border border-lightGray elevation-5 rounded-bl-3xl rounded-br-3xl"
    >
      <ImageBackground
        source={HeaderBGImage}
        className="w-full items-center h-[200] z-0 top-16"
      >
        <View className="flex-row items-center justify-center px-4">
          <BackButton
            backgroundColor={Colors.white}
            iconColor={Colors.textDarkGray}
            borderColor={Colors.lightGray}
          />
          <Text type="h3" className="text-white text-center flex-1 mr-12">
            {title}
          </Text>
        </View>
      </ImageBackground>
    </View>
  );

  if (RoundedHeaderScreen.includes(name)) {
    return roundedHeader();
  } else if (ImageBGHeaderScreens.includes(name)) {
    return imageBGHeader();
  } else {
    return regularHeader();
  }
};

export default Header;
