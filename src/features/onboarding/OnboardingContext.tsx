import React, { createContext, useContext, useState } from "react";
import type { MotivationReason, QuitMethod, Trigger } from "../../types/models";

export interface OnboardingData {
  cigarettesPerDay: number;
  packCost: number;
  cigarettesPerPack: number;
  smokingYears: number;
  quitMethod: QuitMethod;
  motivations: MotivationReason[];
  quitDate: string;
  name: string;
  email: string;
  previousQuitAttempts: number;
  primaryTriggers: Trigger[];
  dailyMotivationGoal: string;
}

const DEFAULTS: OnboardingData = {
  cigarettesPerDay: 10,
  packCost: 10,
  cigarettesPerPack: 20,
  smokingYears: 5,
  quitMethod: "immediate",
  motivations: [],
  quitDate: new Date().toISOString(),
  name: "",
  email: "",
  previousQuitAttempts: 0,
  primaryTriggers: [],
  dailyMotivationGoal: "",
};

interface OnboardingContextValue {
  data: OnboardingData;
  update: (patch: Partial<OnboardingData>) => void;
}

const OnboardingContext = createContext<OnboardingContextValue | undefined>(undefined);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<OnboardingData>(DEFAULTS);
  const update = (patch: Partial<OnboardingData>) => setData((prev) => ({ ...prev, ...patch }));
  return (
    <OnboardingContext.Provider value={{ data, update }}>{children}</OnboardingContext.Provider>
  );
}

export function useOnboardingData() {
  const ctx = useContext(OnboardingContext);
  if (!ctx) throw new Error("useOnboardingData must be used within OnboardingProvider");
  return ctx;
}
