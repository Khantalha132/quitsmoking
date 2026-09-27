import { useCallback, useEffect, useState } from "react";
import { getOrCreateLocalUser } from "../services/database/userRepository";
import type { User } from "../types/models";

export function useCurrentUser() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  const reload = useCallback(async () => {
    const u = await getOrCreateLocalUser();
    setUser(u);
  }, []);

  useEffect(() => {
    (async () => {
      setLoading(true);
      await reload();
      setLoading(false);
    })();
  }, [reload]);

  return { user, loading, reload };
}
