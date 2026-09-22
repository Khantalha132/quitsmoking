import { useEffect, useState } from "react";
import { getSetting, setSetting } from "../services/database/settingsRepository";

const ONBOARDING_KEY = "qs.onboarding.completed";

export function useOnboardingStatus() {
  const [completed, setCompleted] = useState<boolean | null>(null);

  useEffect(() => {
    (async () => {
      const value = await getSetting<boolean>(ONBOARDING_KEY);
      setCompleted(!!value);
    })();
  }, []);

  const markCompleted = async () => {
    await setSetting(ONBOARDING_KEY, true);
    setCompleted(true);
  };

  return { completed, markCompleted };
}
