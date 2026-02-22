"use client";

import { useEffect, useRef } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Id } from "../../convex/_generated/dataModel";

interface UseTypingOptions {
  conversationId: Id<"conversations">;
}

export function useTyping({ conversationId }: UseTypingOptions) {
  const setTyping = useMutation(api.typing.setTyping as never) as unknown as (args: {
    conversationId: Id<"conversations">;
    isTyping: boolean;
  }) => Promise<unknown>;
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const onType = async () => {
    await setTyping({ conversationId, isTyping: true });

    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      void setTyping({ conversationId, isTyping: false });
    }, 2000);
  };

  const stopTyping = async () => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    await setTyping({ conversationId, isTyping: false });
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  return { onType, stopTyping };
}

