"use client";

import { useEffect } from "react";
import { MessageWithSender } from "@/lib/types";
import { MessageBubble } from "@/components/chat/MessageBubble";
import { ScrollToBottomButton } from "@/components/chat/ScrollToBottomButton";
import { useAutoScroll } from "@/hooks/useAutoScroll";
import { Id } from "../../../convex/_generated/dataModel";

interface MessageListProps {
  messages: MessageWithSender[];
  currentUserId?: Id<"users">;
  onDelete: (messageId: string) => void;
  onReact: (messageId: string, emoji: string) => void;
}

export function MessageList({ messages, currentUserId, onDelete, onReact }: MessageListProps) {
  const { containerRef, sentinelRef, showJumpButton, scrollToBottom, onScroll, isNearBottom } =
    useAutoScroll();

  useEffect(() => {
    if (isNearBottom()) {
      scrollToBottom("smooth");
    }
  }, [messages, isNearBottom, scrollToBottom]);

  return (
    <div className="relative flex-1 overflow-hidden">
      <div ref={containerRef} onScroll={onScroll} className="h-full overflow-y-auto px-4 py-4">
        {messages.length === 0 ? (
          <div className="flex h-full items-center justify-center text-center text-slate-500">
            <p>Say hello! 👋 Be the first to send a message.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {messages.map((message) => (
              <MessageBubble
                key={message._id}
                message={message}
                isOwn={message.senderId === currentUserId}
                currentUserId={currentUserId}
                onDelete={onDelete}
                onReact={onReact}
              />
            ))}
          </div>
        )}
        <div ref={sentinelRef} />
      </div>

      {showJumpButton ? <ScrollToBottomButton onClick={() => scrollToBottom()} /> : null}
    </div>
  );
}
