import React, { useRef, useState } from "react";
import { FlatList, KeyboardAvoidingView, Platform, Pressable, TextInput, View } from "react-native";
import { router } from "expo-router";
import { Crown, Send, X } from "lucide-react-native";
import { Screen } from "../../src/components/ui/Screen";
import { Text } from "../../src/components/ui/Text";
import { Button } from "../../src/components/ui/Button";
import { Card } from "../../src/components/ui/Card";
import { useAppTheme } from "../../src/theme/ThemeProvider";
import { useCurrentUser } from "../../src/hooks/useCurrentUser";
import { askQuitCoach } from "../../src/services/ai/quitCoachService";
import type { CoachMessage } from "../../src/services/ai/quitCoachService";
import { PREMIUM_PRICE_USD } from "../../src/services/subscription/subscriptionService";

interface DisplayMessage extends CoachMessage {
  id: string;
}

const WELCOME_MESSAGE: DisplayMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi, I'm Quit Coach. Tell me what's going on — a craving, a rough moment, anything — and I'll help however I can.",
};

export default function QuitCoachScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const { user } = useCurrentUser();
  const [messages, setMessages] = useState<DisplayMessage[]>([WELCOME_MESSAGE]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList>(null);

  const send = async () => {
    const text = input.trim();
    if (!text || sending) return;

    const userMessage: DisplayMessage = { id: `u-${Date.now()}`, role: "user", content: text };
    const history: CoachMessage[] = messages.map(({ role, content }) => ({ role, content }));

    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setSending(true);

    try {
      const reply = await askQuitCoach(text, history);
      setMessages((prev) => [...prev, { id: `a-${Date.now()}`, role: "assistant", content: reply }]);
    } finally {
      setSending(false);
      requestAnimationFrame(() => listRef.current?.scrollToEnd({ animated: true }));
    }
  };

  if (!user?.isPremium) {
    return (
      <Screen edges={["top", "bottom"]}>
        <View style={{ flexDirection: "row", justifyContent: "flex-end" }}>
          <Pressable onPress={() => router.back()} hitSlop={10}>
            <X color={colors.textSecondary} size={24} />
          </Pressable>
        </View>
        <Card style={{ alignItems: "center", gap: spacing.md, marginTop: spacing.xl }}>
          <Crown size={40} color={colors.primary} />
          <Text variant="h2" style={{ textAlign: "center" }}>
            AI Quit Coach is Premium
          </Text>
          <Text color="secondary" style={{ textAlign: "center" }}>
            Unlock the full coach, unlimited journal, and advanced analytics with a ${PREMIUM_PRICE_USD.toFixed(2)} one-time setup fee.
          </Text>
          <Button label={`Unlock Premium — $${PREMIUM_PRICE_USD.toFixed(2)}`} onPress={() => router.push("/premium")} />
        </Card>
      </Screen>
    );
  }

  return (
    <Screen scroll={false} edges={["top", "bottom"]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
        keyboardVerticalOffset={80}
      >
        <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: spacing.md }}>
          <Text variant="h2">Quit Coach</Text>
          <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel="Close">
            <X color={colors.textSecondary} size={24} />
          </Pressable>
        </View>

        <Text variant="caption" color="tertiary" style={{ marginBottom: spacing.md }}>
          A supportive tool, not a medical professional. For emergencies or serious symptoms, contact a
          healthcare provider.
        </Text>

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={{ gap: spacing.sm, paddingBottom: spacing.lg }}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: true })}
          renderItem={({ item }) => (
            <View
              style={{
                alignSelf: item.role === "user" ? "flex-end" : "flex-start",
                backgroundColor: item.role === "user" ? colors.primary : colors.surfaceAlt,
                borderRadius: radius.md,
                paddingVertical: 10,
                paddingHorizontal: spacing.md,
                maxWidth: "85%",
              }}
            >
              <Text variant="body" color={item.role === "user" ? "onPrimary" : "primary"}>
                {item.content}
              </Text>
            </View>
          )}
        />

        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: spacing.sm,
            paddingTop: spacing.sm,
          }}
        >
          <TextInput
            value={input}
            onChangeText={setInput}
            placeholder="Type a message..."
            placeholderTextColor={colors.textTertiary}
            multiline
            style={{
              flex: 1,
              backgroundColor: colors.surfaceAlt,
              borderRadius: radius.pill,
              paddingHorizontal: spacing.md,
              paddingVertical: 10,
              color: colors.textPrimary,
              maxHeight: 100,
            }}
            accessibilityLabel="Message Quit Coach"
          />
          <Pressable
            onPress={send}
            disabled={!input.trim() || sending}
            accessibilityRole="button"
            accessibilityLabel="Send message"
            style={{
              width: 44,
              height: 44,
              borderRadius: 22,
              backgroundColor: colors.primary,
              alignItems: "center",
              justifyContent: "center",
              opacity: !input.trim() || sending ? 0.5 : 1,
            }}
          >
            <Send color={colors.onPrimary} size={18} />
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </Screen>
  );
}
