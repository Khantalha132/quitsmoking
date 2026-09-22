import React from "react";
import { Modal, Pressable, View } from "react-native";
import { Text } from "./Text";
import { Button } from "./Button";
import { useAppTheme } from "../../theme/ThemeProvider";

interface ConfirmDialogProps {
  visible: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function ConfirmDialog({
  visible,
  title,
  message,
  confirmLabel = "Delete",
  cancelLabel = "Cancel",
  destructive = false,
  onCancel,
  onConfirm,
}: ConfirmDialogProps) {
  const { colors, radius, spacing } = useAppTheme();

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.55)", justifyContent: "center", padding: spacing.xl }}>
        <View style={{ backgroundColor: colors.surface, borderRadius: radius.xl, padding: spacing.xl, gap: spacing.md, borderWidth: 1, borderColor: colors.border }}>
          <Text variant="h2">{title}</Text>
          <Text color="secondary">{message}</Text>
          <View style={{ flexDirection: "row", gap: spacing.md, marginTop: spacing.sm }}>
            <Button label={cancelLabel} variant="secondary" fullWidth={false} onPress={onCancel} style={{ flex: 1 }} />
            <Button label={confirmLabel} variant={destructive ? "danger" : "primary"} fullWidth={false} onPress={onConfirm} style={{ flex: 1 }} />
          </View>
          <Pressable onPress={onCancel} accessibilityRole="button" accessibilityLabel="Close confirmation dialog" style={{ position: "absolute", top: 10, right: 14, padding: 8 }}>
            <Text variant="h3" color="secondary">×</Text>
          </Pressable>
        </View>
      </View>
    </Modal>
  );
}
