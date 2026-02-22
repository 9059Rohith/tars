"use client";

import { useRouter } from "next/navigation";
import { EnrichedConversation } from "@/lib/types";
import { ConversationItem } from "@/components/sidebar/ConversationItem";

interface ConversationListProps {
  conversations: EnrichedConversation[];
  activeConversationId?: string;
  unreadCounts: Record<string, number>;
}

export function ConversationList({ conversations, activeConversationId, unreadCounts }: ConversationListProps) {
  const router = useRouter();

  return (
    <div className="space-y-2 p-3">
      {conversations.map((conversation) => (
        <ConversationItem
          key={conversation._id}
          conversation={conversation}
          isActive={conversation._id === activeConversationId}
          unreadCount={unreadCounts[conversation._id] ?? 0}
          onClick={() => router.push(`/chat/${conversation._id}`)}
        />
      ))}
    </div>
  );
}
