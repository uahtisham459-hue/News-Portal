"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";

/** Open tabs re-render from the server this often while visible. */
const AUTO_REFRESH_MS = 5 * 60 * 1000;

/**
 * Keeps an open page in sync with the server's 10-minute feed refresh by
 * silently calling router.refresh() while the tab is visible. Story pages are
 * skipped so an article never disappears under a reader mid-way through.
 */
export default function LiveRefresh() {
  const router = useRouter();
  const pathname = usePathname();
  const isStory = pathname.startsWith("/story/");
  const [refreshing, setRefreshing] = useState(false);
  const lastRefresh = useRef(Date.now());
  const resetTimer = useRef<number | null>(null);

  const refresh = useCallback(() => {
    if (document.visibilityState !== "visible") return;
    if (refreshing) return;
    lastRefresh.current = Date.now();
    setRefreshing(true);
    router.refresh();
    if (resetTimer.current) window.clearTimeout(resetTimer.current);
    resetTimer.current = window.setTimeout(() => setRefreshing(false), 2400);
  }, [refreshing, router]);

  useEffect(() => {
    if (isStory) return;

    const interval = window.setInterval(refresh, AUTO_REFRESH_MS);

    const onVisibility = () => {
      if (
        document.visibilityState === "visible" &&
        Date.now() - lastRefresh.current > AUTO_REFRESH_MS
      ) {
        refresh();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(interval);
      document.removeEventListener("visibilitychange", onVisibility);
      if (resetTimer.current) window.clearTimeout(resetTimer.current);
    };
  }, [isStory, refresh]);

  return (
    <span
      className={`live-status${refreshing ? " is-refreshing" : ""}`}
      title="This page updates itself automatically while open"
    >
      <span className="live-dot" aria-hidden="true" />
      <span className="live-status__text">
        {refreshing ? "Updating…" : "Live feed"}
      </span>
      <span className="live-status__hint">
        {refreshing ? "fetching latest" : "auto-updates"}
      </span>
      <span className="sr-only" role="status" aria-live="polite">
        {refreshing ? "Refreshing the latest headlines" : ""}
      </span>
    </span>
  );
}
