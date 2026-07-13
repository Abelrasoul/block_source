import { useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  FlatList,
  I18nManager,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

import Colors from "@/themes/colors";
import { tabBarClearance } from "@/utils/tabBarLayout";
import { Ionicons } from "@expo/vector-icons";

const isRTL = I18nManager.isRTL;

const labels = {
  greeting: isRTL ? "مرحباً 👋 كيف يمكنني مساعدتك؟" : "Hello 👋 How can I help you?",
  placeholder: isRTL ? "اسأل أي شيء..." : "Ask anything...",
  noResponse: isRTL ? "لا يوجد رد" : "No response",
  error: isRTL ? "حدث خطأ ما" : "Something went wrong",
  headerTitle: isRTL ? "بلك AI" : "Block AI",
};

const AIChatWidget = () => {
  const insets = useSafeAreaInsets();
  const fabBottom = tabBarClearance(insets.bottom);
  const [opened, setOpened] = useState(false);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const flatListRef = useRef<FlatList>(null);
  const [messages, setMessages] = useState([
    {
      id: "1",
      text: labels.greeting,
      sender: "ai",
    },
  ]);

  const slideAnim = useRef(new Animated.Value(400)).current;

  const toggleChat = () => {
    if (opened) {
      Animated.timing(slideAnim, {
        toValue: 400,
        duration: 300,
        useNativeDriver: true,
      }).start(() => setOpened(false));
    } else {
      setOpened(true);
      Animated.timing(slideAnim, {
        toValue: 0,
        duration: 300,
        useNativeDriver: true,
      }).start();
    }
  };

  const sendMessage = async () => {
    if (!message.trim()) return;

    const userMessage = {
      id: Date.now().toString(),
      text: message,
      sender: "user",
    };

    setMessages((prev: any) => [...prev, userMessage]);
    const currentMessage = message;
    setMessage("");
    setLoading(true);

    try {
      const response = await fetch("https://block-ksa.com/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: currentMessage }),
      });

      const data = await response.json();

      setMessages((prev: any) => [
        ...prev,
        {
          id: Math.random().toString(),
          text: data.message || labels.noResponse,
          sender: "ai",
        },
      ]);
    } catch (error) {
      setMessages((prev: any) => [
        ...prev,
        {
          id: Math.random().toString(),
          text: labels.error,
          sender: "ai",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <TouchableOpacity
        style={[
          styles.floatingButton,
          { bottom: fabBottom },
          isRTL ? { left: 20, right: undefined } : { right: 20 },
        ]}
        onPress={toggleChat}
      >
        <Ionicons
          name={opened ? "close" : "chatbubble-ellipses"}
          size={26}
          color="#fff"
        />
      </TouchableOpacity>

      {opened && (
        <Animated.View
          style={[
            styles.chatContainer,
            { bottom: fabBottom + 45 + 10 },
            isRTL ? { left: 20, right: undefined } : { right: 20 },
            { transform: [{ translateY: slideAnim }] },
          ]}
        >
          <View style={styles.header}>
            <Text style={styles.headerTitle}>{labels.headerTitle}</Text>
            <TouchableOpacity onPress={toggleChat}>
              <Ionicons name="close" size={20} color="#fff" />
            </TouchableOpacity>
          </View>

          <FlatList
            ref={flatListRef}
            style={{ flex: 1 }}
            data={messages}
            keyExtractor={(item: any) => item.id}
            contentContainerStyle={{ padding: 15 }}
            onContentSizeChange={() =>
              flatListRef.current?.scrollToEnd({ animated: true })
            }
            renderItem={({ item }: any) => (
              <View
                style={[
                  styles.messageBubble,
                  item.sender === "user"
                    ? [styles.userBubble, { alignSelf: isRTL ? "flex-start" : "flex-end" }]
                    : [styles.aiBubble, { alignSelf: isRTL ? "flex-end" : "flex-start" }],
                ]}
              >
                <Text
                  style={{
                    color: item.sender === "user" ? "#fff" : "#222",
                    textAlign: isRTL ? "right" : "left",
                  }}
                >
                  {item.text}
                </Text>
              </View>
            )}
          />

          <View style={styles.inputContainer}>
            <TextInput
              value={message}
              onChangeText={setMessage}
              placeholder={labels.placeholder}
              style={[styles.input, { textAlign: isRTL ? "right" : "left" }]}
              multiline
            />
            <TouchableOpacity
              style={styles.sendButton}
              onPress={sendMessage}
            >
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Ionicons
                  name="send"
                  size={18}
                  color="#fff"
                />
              )}
            </TouchableOpacity>
          </View>
        </Animated.View>
      )}
    </>
  );
};

export default AIChatWidget;

const styles = StyleSheet.create({
  floatingButton: {
    position: "absolute",
    width: 45,
    height: 45,
    borderRadius: 30,
    backgroundColor: Colors.secondary,
    justifyContent: "center",
    alignItems: "center",
    zIndex: 9999,
    elevation: 10,
  },

  chatContainer: {
    position: "absolute",
    width: 340,
    height: 500,
    backgroundColor: "#fff",
    borderRadius: 20,
    overflow: "hidden",
    elevation: 20,
    zIndex: 9999,
  },

  header: {
    backgroundColor: Colors.secondary,
    height: 60,
    justifyContent: "space-between",
    alignItems: "center",
    flexDirection: "row",
    paddingHorizontal: 15,
  },

  headerTitle: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },

  messageBubble: {
    padding: 12,
    borderRadius: 14,
    marginBottom: 10,
    maxWidth: "80%",
  },

  userBubble: {
    backgroundColor: Colors.secondary,
  },

  aiBubble: {
    backgroundColor: "#f1f1f1",
  },

  inputContainer: {
    borderTopWidth: 1,
    borderColor: "#eee",
    padding: 10,
    alignItems: "center",
    flexDirection: "row",
  },

  input: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    maxHeight: 100,
  },

  sendButton: {
    width: 35,
    height: 35,
    borderRadius: 22,
    backgroundColor: Colors.secondary,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
    marginStart: 10,
  },
});
