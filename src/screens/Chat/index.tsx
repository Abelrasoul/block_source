import { MapBgImage } from "@/assets";
import {
  Container,
  ImageWithLoader,
  Input,
  KeyboardAvoidingView,
  PaddingView,
  Pressable,
  Skeleton,
  Text,
} from "@/comman";
import { ImageSender, LocationPicker } from "@/components/chatComponents";
import {
  useGetMessages,
  usePostChatFileMessage,
  usePostChatMessage,
} from "@/hooks/Queries";
import { useAppSelector } from "@/hooks/reduxHooks";
import { useIsOnline } from "@/hooks/useIsOnline";
import { useScreenStatusBar } from "@/hooks/useScreenStatusBar";
import Colors from "@/themes/colors";
import { AntDesign, Feather, FontAwesome6 } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, Linking, Platform, ScrollView, View } from "react-native";

const MESSAGE_SKELETONS = [
  { isSender: true, width: "60%" },
  { isSender: false, width: "45%" },
  { isSender: true, width: "70%" },
  { isSender: false, width: "35%" },
  { isSender: true, width: "50%" },
];

const MessagesSkeleton = () => (
  <View className="bg-white rounded-3xl pt-4 pb-6 px-3">
    {MESSAGE_SKELETONS.map((m, i) => (
      <View
        key={i}
        className={`mb-4 ${m.isSender ? "items-start" : "items-end"}`}
      >
        <Skeleton width={m.width as any} height={40} rounded={18} />
      </View>
    ))}
  </View>
);

const Chat = () => {
  const { roomId, status } = useLocalSearchParams();
  const {
    data: messagesData,
    isPending,
    refetch,
  } = useGetMessages(Number(roomId));
  const { mutate: postMessage, isPending: isPostPending } = usePostChatMessage(
    Number(roomId),
  );
  const { mutate: postFileMessage, isPending: isPostFilePending } =
    usePostChatFileMessage(Number(roomId));
  const [message, setMessage] = useState("");
  const { t } = useTranslation();
  const scrollViewRef = useRef<ScrollView>(null);
  const isOnline = useIsOnline();
  const { user } = useAppSelector((state) => state.auth);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [showLocationPicker, setShowLocationPicker] = useState(false);
  const messages = messagesData || [];
  useScreenStatusBar({ style: "dark" });
  const pickFile = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          "application/pdf",
          "text/plain",
          "application/msword",
          "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
        ],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];

      const formData = new FormData();

      formData.append("message", file.name);
      formData.append("file", {
        uri: file.uri,
        name: file.name,
        type: file.mimeType || "application/octet-stream",
      } as any);

      postFileMessage(formData as any, {
        onSuccess: () => {
          scrollToBottom();
        },
      });
    } catch (error) {
      console.log("FILE ERROR:", error);
    }
  };
  useEffect(() => {
    if (messagesData && messagesData.length > 0) {
      scrollToBottom();
    }
  }, [messagesData]);

  const scrollToBottom = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollToEnd({ animated: true });
    }, 50);
  };

  const handleRefresh = async () => {
    await refetch();
  };

  const onSendMessage = () => {
    const trimmed = message.trim();
    if (!trimmed) return;

    setMessage("");
    postMessage(trimmed, {
      onSuccess: () => scrollToBottom(),
    });
  };

  const handleAttachmentPress = async (url: string) => {
    try {
      const supported = await Linking.canOpenURL(url);
      if (supported) {
        await Linking.openURL(url);
      } else {
        Alert.alert(t("chat.error"), t("chat.cannotOpenAttachment"), [
          { text: t("common.ok") },
        ]);
      }
    } catch (_) {
      console.log("error ....", _);
      Alert.alert(t("chat.error"), t("chat.failedToOpenAttachment"), [
        { text: t("common.ok") },
      ]);
    }
  };

  const renderAttachment = (attachment: any) => {
    const fileName = attachment.url?.split("/").pop() || "file";

    return (
      <Pressable
        backgroundColor={Colors.mainTextColor}
        onPress={() => handleAttachmentPress(attachment.url)}
        className="mt-2 flex-row items-center p-3 rounded-xl"
      >
        <View className="w-[40] h-[40] bg-white/20 rounded-xl justify-center items-center">
          <Feather name="file" size={20} color={Colors.white} />
        </View>
        <View className="flex-1 px-2">
          <Text type="p4" className="text-white" numberOfLines={1}>
            {fileName}
          </Text>
        </View>
        <Feather name="download" size={18} color={Colors.white} />
      </Pressable>
    );
  };

  const renderImageMessage = (attachment: any) => {
    return (
      <Pressable
        onPress={() => setSelectedImage(attachment.url)}
        className="mt-2"
      >
        <ImageWithLoader
          source={{ uri: attachment.url }}
          className="w-[120] h-[120]"
          resizeMode="contain"
        />
      </Pressable>
    );
  };

  const openInMaps = async (lat: number, lng: number) => {
    const url =
      Platform.OS === "ios"
        ? `https://maps.apple.com/?ll=${lat},${lng}&q=${lat},${lng}`
        : `https://www.google.com/maps?q=${lat},${lng}`;

    try {
      await Linking.openURL(url);
    } catch (_) {
      Alert.alert(t("chat.error"), t("chat.failedToOpenAttachment"), [
        { text: t("common.ok") },
      ]);
    }
  };

  const renderLocation = (attachment: any) => {
    return (
      <Pressable
        onPress={() => openInMaps(attachment.latitude, attachment.longitude)}
        className="mt-2 w-[100%] overflow-hidden"
        rounded={30}
        backgroundColor={Colors.white}
      >
        <ImageWithLoader
          source={MapBgImage}
          className="w-[100%] h-[120] rounded-md"
          resizeMode="cover"
        />
      </Pressable>
    );
  };

  const renderMessageContent = (msg: any, isSender: boolean) => {
    const bubbleColor = isSender ? "bg-chatSenderBG" : "bg-chatReceiverBG";
    const alignSelf = isSender ? "self-start" : "self-end";
    const corners = isSender
      ? "rounded-3xl rounded-bl-sm"
      : "rounded-3xl rounded-br-sm";
    const textAlign = isSender ? "text-left" : "text-right";

    return (
      <View
        className={`${bubbleColor} ${alignSelf} ${corners} px-4 py-3 max-w-[80%] mb-1`}
      >
        {msg.type === "image" && msg.attachment && (
          <>
            {msg.message && (
              <Text type="p3" className={textAlign}>
                {msg.message}
              </Text>
            )}
            {renderImageMessage(msg.attachment)}
          </>
        )}
        {msg.type === "file" && msg.attachment && (
          <>
            {msg.message && (
              <Text type="p3" className={textAlign}>
                {msg.message}
              </Text>
            )}
            {renderAttachment(msg.attachment)}
          </>
        )}
        {msg.type === "location" && msg.attachment && (
          <>
            {msg.message && (
              <Text type="p3" className={textAlign}>
                {msg.message}
              </Text>
            )}
            {renderLocation(msg.attachment)}
          </>
        )}
        {msg.type === "text" && (
          <Text type="p3" className={textAlign}>
            {msg.message}
          </Text>
        )}
      </View>
    );
  };

  const renderMessageGroup = (
    group: any,
    periodIndex: number,
    groupIndex: number,
  ) => {
    const sender = group.sender;
    const isSender = sender?.id === user?.id;
    const lastMessage = group.messages[group.messages.length - 1];

    return (
      <View
        key={`${periodIndex}-${groupIndex}`}
        className={`flex-row items-end mb-4
            ${isSender ? "justify-start" : "justify-end flex-row-reverse"}
          `}
      >
        <View className="w-[40] h-[40] rounded-full overflow-hidden bg-[#F2F2F2] mx-2">
          <ImageWithLoader
            source={{ uri: sender?.image }}
            className="w-[40] h-[40]"
          />
        </View>

        <View className="flex-1">
          {group.messages.map((msg: any, msgIndex: number) => (
            <View key={msg.id || msgIndex}>
              {renderMessageContent(msg, isSender)}
            </View>
          ))}

          <Text
            type="p6"
            className={`text-lightTextGray mt-1 ${isSender ? "text-left" : "text-right"}`}
          >
            {lastMessage?.time}
          </Text>
        </View>
      </View>
    );
  };

  const renderDateSeparator = (period: string) => (
    <View className="items-center my-3">
      <View className="bg-[#F3F3F3] px-4 py-1 rounded-full">
        <Text type="p5" className="text-lightTextGray">
          {period}
        </Text>
      </View>
    </View>
  );

  const canSend = !!message.trim() && !isPostPending;

  return (
    <KeyboardAvoidingView className="flex-1 bg-screenBG" screenName="Product">
      <Container
        ref={scrollViewRef}
        className={isOnline ? "mt-28" : "mt-36"}
        refreshingExternal={isPending}
        onRefresh={handleRefresh}
        onContentSizeChange={scrollToBottom}
        noData={messages.length === 0}
      >
        <PaddingView>
          {isPending ? (
            <MessagesSkeleton />
          ) : (
            <View className="bg-white rounded-3xl pt-4 pb-6 px-3">
              {messages.map((period: any, periodIndex: number) => (
                <View key={periodIndex}>
                  {renderDateSeparator(period.period)}
                  {period.groups.map((group: any, groupIndex: number) =>
                    renderMessageGroup(group, periodIndex, groupIndex),
                  )}
                </View>
              ))}
            </View>
          )}
        </PaddingView>
      </Container>

      {status !== "closed" && (
        <View className="flex-row gap-2 bg-background w-full h-[125] px-4 pt-4 -bottom-6 shadow-lg">
          <Pressable
            onPress={onSendMessage}
            disabled={!canSend}
            icon={<AntDesign name="send" size={16} color={Colors.white} />}
            backgroundColor={Colors.secondary}
            textSize="p4"
            className="h-[40] w-[40] justify-center items-center"
            rounded={50}
            loader={isPostPending}
          />

          <View className="flex-1">
            <Input
              value={message}
              onChangeText={setMessage}
              placeholder={t("chat.enterMessage")}
              placeholderTextColor={Colors.lightTextGray}
              returnKeyType="send"
              onSubmitEditing={onSendMessage}
              inputHeight={45}
              className="justify-center flex-1"
            />
          </View>
          <View className="flex-row gap-2">
            <ImageSender
              roomId={Number(roomId)}
              onSend={scrollToBottom}
              image={selectedImage}
              onClose={() => setSelectedImage(null)}
            />

            <Pressable
              onPress={pickFile}
              icon={<FontAwesome6 name="file" size={16} color={Colors.white} />}
              backgroundColor={Colors.secondary}
              className="h-[40] w-[40] justify-center items-center"
              rounded={50}
            />
            <Pressable
              onPress={() => setShowLocationPicker(true)}
              icon={
                <FontAwesome6
                  name="location-dot"
                  size={16}
                  color={Colors.white}
                />
              }
              backgroundColor={Colors.secondary}
              className="h-[40] w-[40] justify-center items-center"
              rounded={50}
            />
          </View>
        </View>
      )}
      <LocationPicker
        visible={showLocationPicker}
        roomId={Number(roomId)}
        onClose={() => setShowLocationPicker(false)}
        onSend={scrollToBottom}
      />
    </KeyboardAvoidingView>
  );
};

export default Chat;
