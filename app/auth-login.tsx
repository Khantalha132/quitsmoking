import React, { useState } from "react";
import { TextInput, View } from "react-native";
import { router } from "expo-router";
import { Screen } from "../src/components/ui/Screen";
import { Text } from "../src/components/ui/Text";
import { Button } from "../src/components/ui/Button";
import { useAppTheme } from "../src/theme/ThemeProvider";
import { useToast } from "../src/components/ui/Toast";
import { authService } from "../src/services/auth/authService";

export default function AuthLoginScreen() {
  const { colors, radius, spacing } = useAppTheme();
  const { showToast } = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const signIn = async () => {
    setLoading(true);
    try {
      await authService.signInWithEmail({ email, password });
      showToast("Signed in successfully.");
      router.replace("/(tabs)/home");
    } catch (e) {
      showToast(e instanceof Error ? e.message : "Sign in failed.", "error");
    } finally { setLoading(false); }
  };

  const inputStyle = { backgroundColor: colors.surfaceAlt, borderRadius: radius.md, paddingHorizontal: spacing.md, paddingVertical: 14, color: colors.textPrimary, fontSize: 16, borderWidth: 1, borderColor: colors.border } as const;

  return (
    <Screen edges={["top", "bottom"]}>
      <View style={{ gap: spacing.xl }}>
        <View style={{ gap: spacing.sm }}>
          <Text variant="h1">Welcome back</Text>
          <Text color="secondary">Sign in to your local Quit Smoking Coach account on this device.</Text>
        </View>
        <View style={{ gap: spacing.md }}>
          <TextInput value={email} onChangeText={setEmail} placeholder="Email" placeholderTextColor={colors.textTertiary} autoCapitalize="none" keyboardType="email-address" style={inputStyle} />
          <TextInput value={password} onChangeText={setPassword} placeholder="Password" placeholderTextColor={colors.textTertiary} secureTextEntry style={inputStyle} />
        </View>
        <Button label="Sign In" onPress={signIn} loading={loading} disabled={!email.trim() || !password} />
        <Button label="Back" variant="secondary" onPress={() => router.back()} />
        <Text variant="caption" color="tertiary" style={{ textAlign: "center" }}>This build stores the account securely on this device. Cloud sync requires connecting a backend such as Supabase or Firebase.</Text>
      </View>
    </Screen>
  );
}
