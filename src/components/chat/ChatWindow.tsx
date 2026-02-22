"use client";

import { useEffect, useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Id } from "../../../convex/_generated/dataModel";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { useTyping } from "@/hooks/useTyping";
import { ChatHeader } from "@/components/chat/ChatHeader";
import { MessageList } from "@/components/chat/MessageList";
import { MessageInput } from "@/components/chat/MessageInput";
import { TypingIndicator } from "@/components/chat/TypingIndicator";
import { MessageSkeletonList } from "@/components/shared/SkeletonLoader";
import { EnrichedConversation, MessageWithSender } from "@/lib/types";
import { Button } from "@/components/ui/button";

interface ChatWindowProps {
  conversationId: string;
}

export function ChatWindow({ conversationId }: ChatWindowProps) {
  const typedConversationId = conversationId as Id<"conversations">;
  const me = useCurrentUser();
  const [sendError, setSendError] = useState<string | null>(null);
  const [lastFailedMessage, setLastFailedMessage] = useState<string>("");

  const conversation = useQuery(api.conversations.getConversationById as never, {
    conversationId: typedConversationId,
  } as never) as EnrichedConversation | null | undefined;

  const messages = useQuery(api.messages.getMessages as never, {
    conversationId: typedConversationId,
  } as never) as MessageWithSender[] | undefined;

  const typingUsers = (useQuery(api.typing.getTypingUsers as never, {
    conversationId: typedConversationId,
  } as never) as { _id: string; name: string }[] | undefined) ?? [];

  const sendMessage = useMutation(api.messages.sendMessage as never) as unknown as (args: {
    conversationId: Id<"conversations">;
    content: string;
  }) => Promise<Id<"messages">>;
  const deleteMessage = useMutation(api.messages.deleteMessage as never) as unknown as (args: {
    messageId: Id<"messages">;
  }) => Promise<boolean>;
  const addReaction = useMutation(api.messages.addReaction as never) as unknown as (args: {
    messageId: Id<"messages">;
    emoji: string;
  }) => Promise<boolean>;
  const markAsRead = useMutation(api.readReceipts.markAsRead as never) as unknown as (args: {
    conversationId: Id<"conversations">;
    lastMessageId?: Id<"messages">;
  }) => Promise<unknown>;

  const { onType, stopTyping } = useTyping({ conversationId: typedConversationId });

  const latestMessageId = useMemo(() => messages?.at(-1)?._id, [messages]);

  useEffect(() => {
    if (latestMessageId) {
      void markAsRead({ conversationId: typedConversationId, lastMessageId: latestMessageId });
    }
  }, [latestMessageId, markAsRead, typedConversationId]);

  const otherTyping = typingUsers[0];

  const handleSend = async (content: string) => {
    setSendError(null);
    try {
      await sendMessage({ conversationId: typedConversationId, content });
    } catch (error) {
      setLastFailedMessage(content);
      setSendError("Failed to send. Retry?");
      console.error(error);
    }
  };

  if (conversation === undefined || messages === undefined || me === undefined) {
    return <MessageSkeletonList />;
  }

  if (!conversation || !me) {
    return <div className="flex h-full items-center justify-center text-slate-500">Conversation not found.</div>;
  }

  return (
    <div className="flex h-full flex-col bg-[#16161e]">
      <ChatHeader conversation={conversation} />
      <MessageList
        messages={messages}
        currentUserId={me._id}
        onDelete={(messageId) => void deleteMessage({ messageId: messageId as Id<"messages"> })}
        onReact={(messageId, emoji) =>
          void addReaction({ messageId: messageId as Id<"messages">, emoji })
        }
      />
      {otherTyping ? <TypingIndicator name={otherTyping.name} /> : null}
      {sendError ? (
        <div className="flex items-center justify-center gap-2 px-4 pb-2 text-sm text-rose-400">
          <span>{sendError}</span>
          <Button
            size="sm"
            variant="destructive"
            onClick={() => void handleSend(lastFailedMessage)}
            className="h-7"
          >
            Retry
          </Button>
        </div>
      ) : null}
      <MessageInput onSend={handleSend} onType={() => void onType()} onStopTyping={stopTyping} />
    </div>
  );
}

