"use client";

import { Badge } from "@/components/ui/badge";
import { formatMessageTime } from "@/lib/formatTime";
import { cn } from "@/lib/utils";
import { EnrichedConversation } from "@/lib/types";
import { UserAvatar } from "@/components/shared/UserAvatar";

interface ConversationItemProps {
  conversation: EnrichedConversation;
  isActive: boolean;
  unreadCount: number;
  onClick: () => void;
}

export function ConversationItem({ conversation, isActive, unreadCount, onClick }: ConversationItemProps) {
  const title = conversation.isGroup
    ? conversation.groupName ?? "Untitled Group"
    : conversation.otherParticipant?.name ?? "Unknown";

  const preview = conversation.lastMessage?.isDeleted
    ? "This message was deleted"
    : conversation.lastMessage?.content ?? "No messages yet";

  return (
    <button
      className={cn(
        "w-full rounded-xl border p-3 text-left transition-all duration-150 hover:border-white/15 hover:bg-white/[0.04]",
        isActive ? "border-indigo-500/50 bg-indigo-500/10" : "border-white/5 bg-white/[0.02]",
      )}
      onClick={onClick}
      type="button"
    >
      <div className="flex items-start gap-3">
        <UserAvatar
          name={title}
          imageUrl={conversation.isGroup ? conversation.groupImage : conversation.otherParticipant?.imageUrl}
          isOnline={conversation.isGroup ? undefined : conversation.otherParticipant?.isOnline}
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center justify-between gap-2">
            <p className="truncate text-sm font-medium text-slate-100">{title}</p>
            <span className="text-xs text-slate-500">{formatMessageTime(conversation.lastMessageTime)}</span>
          </div>
          <p className="truncate text-xs text-slate-500">{preview.slice(0, 40)}</p>
          {conversation.isGroup ? (
            <p className="mt-1 text-[11px] text-slate-500">{conversation.participantIds.length} members</p>
          ) : null}
        </div>
        {unreadCount > 0 ? <Badge className="h-5 min-w-5 justify-center px-1.5">{unreadCount}</Badge> : null}
      </div>
    </button>
  );
}
