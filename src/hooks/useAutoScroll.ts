"use client";

import { useCallback, useMemo, useRef, useState } from "react";

export function useAutoScroll() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [showJumpButton, setShowJumpButton] = useState(false);

  const isNearBottom = useCallback(() => {
    const container = containerRef.current;
    if (!container) {
      return true;
    }

    const remaining = container.scrollHeight - container.scrollTop - container.clientHeight;
    return remaining <= 100;
  }, []);

  const scrollToBottom = useCallback((behavior: ScrollBehavior = "smooth") => {
    sentinelRef.current?.scrollIntoView({ behavior, block: "end" });
  }, []);

  const onScroll = useCallback(() => {
    setShowJumpButton(!isNearBottom());
  }, [isNearBottom]);

  const api = useMemo(
    () => ({
      containerRef,
      sentinelRef,
      showJumpButton,
      scrollToBottom,
      onScroll,
      isNearBottom,
    }),
    [showJumpButton, scrollToBottom, onScroll, isNearBottom],
  );

  return api;
}
