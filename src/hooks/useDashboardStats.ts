import { useCallback, useEffect, useRef, useState } from "react";
import { useFocusEffect } from "expo-router";
import { getDashboardStats, DashboardStats } from "../services/statsService";

/**
 * Polls dashboard stats every second so the smoke-free timer feels alive,
 * while re-fetching the heavier database-derived numbers (avoided count,
 * money saved, achievements sync) once every 30s to avoid hammering SQLite.
 */
export function useDashboardStats(userId: string | undefined) {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const refresh = useCallback(async () => {
    if (!userId) return;
    try {
      const result = await getDashboardStats(userId);
      if (mounted.current) setStats(result);
    } catch {
      /* keep the last good stats; next tick retries */
    }
  }, [userId]);

  // Tabs stay mounted, so logging a cigarette/relapse and coming back would
  // otherwise show stale numbers for up to 30s. Re-fetch on every focus.
  useFocusEffect(
    useCallback(() => {
      refresh();
    }, [refresh])
  );

  useEffect(() => {
    if (!userId) return;
    setLoading(true);
    refresh().finally(() => setLoading(false));

    const heavyInterval = setInterval(refresh, 30000);
    return () => clearInterval(heavyInterval);
  }, [userId, refresh]);

  // Lightweight local tick so days/hours/minutes advance smoothly between
  // heavy refreshes, without re-querying the database every second.
  useEffect(() => {
    if (!stats?.quitDate) return;
    const tick = setInterval(() => {
      setStats((prev) => {
        if (!prev || !prev.quitDate) return prev;
        const elapsedMs = Date.now() - new Date(prev.quitDate).getTime();
        const totalSeconds = Math.max(0, Math.floor(elapsedMs / 1000));
        return {
          ...prev,
          elapsed: {
            days: Math.floor(totalSeconds / 86400),
            hours: Math.floor((totalSeconds % 86400) / 3600),
            minutes: Math.floor((totalSeconds % 3600) / 60),
            seconds: totalSeconds % 60,
            totalSeconds,
          },
        };
      });
    }, 1000);
    return () => clearInterval(tick);
  }, [stats?.quitDate]);

  return { stats, loading, refresh };
}
