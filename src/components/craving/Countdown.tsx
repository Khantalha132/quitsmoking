import React, { useEffect, useState } from "react";
import { Text } from "../ui/Text";

export function Countdown({ seconds }: { seconds: number }) {
  const [remaining, setRemaining] = useState(seconds);

  useEffect(() => {
    setRemaining(seconds);
    const interval = setInterval(() => {
      setRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => clearInterval(interval);
  }, [seconds]);

  const minutes = Math.floor(remaining / 60);
  const secs = remaining % 60;

  return (
    <Text variant="display" accessibilityLabel={`${minutes} minutes ${secs} seconds remaining`}>
      {minutes}:{secs.toString().padStart(2, "0")}
    </Text>
  );
}
