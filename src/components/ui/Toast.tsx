import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { AlertCircle, CheckCircle2, Info } from "lucide-react-native";
import { Text } from "./Text";
import { useAppTheme } from "../../theme/ThemeProvider";

type ToastKind = "success" | "error" | "info";
type ToastItem = { id: number; message: string; kind: ToastKind };
interface ToastContextValue {
  showToast: (message: string, kind?: ToastKind) => void;
}
const ToastContext = createContext<ToastContextValue | undefined>(undefined);
let nextId = 1;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const showToast = useCallback((message: string, kind: ToastKind = "success") => {
    const id = nextId++;
    setItems((v) => [...v.slice(-2), { id, message, kind }]);
    setTimeout(() => setItems((v) => v.filter((x) => x.id !== id)), 2800);
  }, []);
  const value = useMemo(() => ({ showToast }), [showToast]);
  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastOverlay items={items} />
    </ToastContext.Provider>
  );
}

function ToastOverlay({ items }: { items: ToastItem[] }) {
  const { colors, radius, spacing } = useAppTheme();
  const insets = useSafeAreaInsets();
  return (
    <View
      pointerEvents="none"
      style={{
        position: "absolute",
        left: spacing.lg,
        right: spacing.lg,
        top: insets.top + 8,
        gap: spacing.sm,
        zIndex: 9999,
      }}
    >
      {items.map((item) => {
        const Icon = item.kind === "error" ? AlertCircle : item.kind === "info" ? Info : CheckCircle2;
        const accent =
          item.kind === "error" ? colors.danger : item.kind === "info" ? colors.accent : colors.success;
        return (
          <View
            key={item.id}
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: spacing.sm,
              backgroundColor: colors.surface,
              borderColor: accent,
              borderWidth: 1.5,
              borderRadius: radius.lg,
              paddingHorizontal: spacing.md,
              paddingVertical: 14,
            }}
          >
            <Icon size={20} color={accent} />
            <Text style={{ flex: 1 }}>{item.message}</Text>
          </View>
        );
      })}
    </View>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
