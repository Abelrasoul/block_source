import { Card, Input, KeyboardAwareScrollView, PaddingView, Pressable, SelectPicker, Text } from "@/comman";
import { showToast } from "@/features/toaster";
import useProviderContact from "@/hooks/Queries/Provider/useProviderContact";
import { useAppDispatch } from "@/hooks/reduxHooks";
import { useIsOnline } from "@/hooks/useIsOnline";
import Colors from "@/themes/colors";
import { Feather, FontAwesome } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { useState } from "react";
import { useTranslation } from "react-i18next";
import { Alert, TouchableOpacity, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const Contact = () => {
  const { t } = useTranslation();
  const dispatch = useAppDispatch();
  const isOnline = useIsOnline();
  const { mutate: sendContact, isPending } = useProviderContact();

  const [supportType, setSupportType] = useState<string>("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [attachment, setAttachment] = useState<{
    uri: string;
    name: string;
    type: string;
  } | null>(null);

  const supportTypes = [
    { label: t("providerContact.support"), value: "support" },
    { label: t("providerContact.clarify"), value: "clarify" },
  ];

  const pickAttachment = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: ["application/pdf", "image/png", "image/jpeg", "image/webp"],
      copyToCacheDirectory: true,
    });
    if (result.canceled) return;
    const asset = result.assets[0];
    if (asset.size && asset.size > 5 * 1024 * 1024) {
      Alert.alert(t("providerContact.fileTooLarge"));
      return;
    }
    setAttachment({ uri: asset.uri, name: asset.name, type: asset.mimeType ?? "application/octet-stream" });
  };

  const handleSubmit = () => {
    if (!supportType || !subject.trim() || !message.trim()) {
      dispatch(showToast(t("providerContact.requiredFields")));
      return;
    }

    const fd = new FormData();
    fd.append("support_type", supportType);
    fd.append("subject", subject.trim());
    fd.append("message", message.trim());
    if (attachment) {
      fd.append("attachment", {
        uri: attachment.uri,
        name: attachment.name,
        type: attachment.type,
      } as any);
    }

    sendContact(fd, {
      onSuccess: (res: any) => {
        dispatch(showToast(res?.data?.message ?? t("providerContact.sent")));
        setSupportType("");
        setSubject("");
        setMessage("");
        setAttachment(null);
      },
      onError: (err: any) =>
        dispatch(showToast(err?.response?.data?.message ?? t("general.error"))),
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-screenBG">
      <KeyboardAwareScrollView>
        <PaddingView className={`pb-10 ${isOnline ? "mt-[70]" : "mt-[90]"}`}>
          <Card backgroundColor={Colors.white} className="mb-4 border border-gray" rounded={12}>
            {/* Support type picker */}
            <SelectPicker
              label={t("providerContact.type")}
              placeholder={t("providerContact.selectType")}
              data={supportTypes}
              value={supportType}
              onChange={(val) => setSupportType(val)}
            />

            <Input
              label={t("providerContact.subject")}
              value={subject}
              onChangeText={setSubject}
              required
            />

            <Input
              label={t("providerContact.message")}
              value={message}
              onChangeText={setMessage}
              multiline
              inputHeight={120}
              required
            />

            {/* Attachment picker */}
            <View className="mt-2">
              <Text type="p4" className="text-mainTextColor mb-2">
                {t("providerContact.attachment")}
              </Text>
              {attachment ? (
                <View className="flex-row items-center bg-screenBG rounded-xl px-3 py-2">
                  <FontAwesome name="file" size={16} color={Colors.secondary} />
                  <Text type="p4" className="flex-1 text-textDarkGray ms-2" numberOfLines={1}>
                    {attachment.name}
                  </Text>
                  <TouchableOpacity onPress={() => setAttachment(null)}>
                    <Feather name="x" size={18} color={Colors.error} />
                  </TouchableOpacity>
                </View>
              ) : (
                <TouchableOpacity
                  onPress={pickAttachment}
                  className="flex-row items-center justify-center border border-dashed border-gray rounded-xl py-3 bg-screenBG"
                >
                  <Feather name="paperclip" size={16} color={Colors.lightTextGray} />
                  <Text type="p4" className="text-lightTextGray ms-2">
                    {t("providerContact.addAttachment")}
                  </Text>
                </TouchableOpacity>
              )}
              <Text type="p5" className="text-lightTextGray mt-1">
                {t("providerContact.attachmentHint")}
              </Text>
            </View>
          </Card>

          <Pressable
            text={t("general.sendMessage")}
            onPress={handleSubmit}
            backgroundColor={Colors.secondary}
            textStyle={{ color: Colors.white }}
            className="h-12"
            rounded={12}
            loader={isPending}
          />
        </PaddingView>
      </KeyboardAwareScrollView>
    </SafeAreaView>
  );
};

export default Contact;
