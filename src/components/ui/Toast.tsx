import React, { createContext, useCallback, useContext, useMemo, useState } from "react";
import { View } from "react-native";
import { CheckCircle2, AlertCircle, Info } from "lucide-react-native";
import { Text } from "./Text";
import { useAppTheme } from "../../theme/ThemeProvider";

type ToastKind = "success" | "error" | "info";
type ToastItem = { id: number; message: string; kind: ToastKind };
interface ToastContextValue { showToast: (message: string, kind?: ToastKind) => void; }
const ToastContext = createContext<ToastContextValue | undefined>(undefined);
let nextId = 1;

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);
  const showToast = useCallback((message: string, kind: ToastKind = "success") => {
    const id = nextId++;
    setItems((v) => [...v, { id, message, kind }]);
    setTimeout(() => setItems((v) => v.filter((x) => x.id !== id)), 2600);
  }, []);
  const value = useMemo(() => ({ showToast }), [showToast]);
  return <ToastContext.Provider value={value}>
    {children}
    <ToastOverlay items={items} />
  </ToastContext.Provider>;
}

function ToastOverlay({ items }: { items: ToastItem[] }) {
  const { colors, radius, spacing } = useAppTheme();
  return <View pointerEvents="none" style={{ position: "absolute", left: spacing.lg, right: spacing.lg, bottom: spacing.xl, gap: spacing.sm, zIndex: 9999 }}>
    {items.map((item) => {
      const Icon = item.kind === "error" ? AlertCircle : item.kind === "info" ? Info : CheckCircle2;
      return <View key={item.id} style={{ flexDirection: "row", alignItems: "center", gap: spacing.sm, backgroundColor: colors.surface, borderColor: colors.border, borderWidth: 1, borderRadius: radius.lg, paddingHorizontal: spacing.md, paddingVertical: spacing.md, shadowColor: "#000", shadowOpacity: 0.12, shadowRadius: 12, elevation: 8 }}>
        <Icon size={20} color={item.kind === "error" ? colors.danger : item.kind === "info" ? colors.accent : colors.success} />
        <Text style={{ flex: 1 }}>{item.message}</Text>
      </View>;
    })}
  </View>;
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast must be used within ToastProvider");
  return ctx;
}
