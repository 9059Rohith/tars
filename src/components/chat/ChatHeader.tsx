"use client";

import { ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { EnrichedConversation } from "@/lib/types";

interface ChatHeaderProps {
  conversation: EnrichedConversation;
}

export function ChatHeader({ conversation }: ChatHeaderProps) {
  const router = useRouter();
  const title = conversation.isGroup
    ? conversation.groupName ?? "Untitled Group"
    : conversation.otherParticipant?.name ?? "Unknown";
  const subtitle = conversation.isGroup
    ? `${conversation.participantIds.length} members`
    : conversation.otherParticipant?.isOnline
      ? "Online"
      : "Offline";

  return (
    <header className="flex h-16 items-center gap-3 border-b border-white/10 bg-[#16161e] px-4">
      <Button
        variant="ghost"
        size="icon"
        className="md:hidden"
        onClick={() => router.push("/chat")}
        aria-label="Back"
      >
        <ArrowLeft className="h-5 w-5" />
      </Button>
      <UserAvatar
        name={title}
        imageUrl={conversation.isGroup ? conversation.groupImage : conversation.otherParticipant?.imageUrl}
        isOnline={conversation.isGroup ? undefined : conversation.otherParticipant?.isOnline}
      />
      <div className="min-w-0">
        <p className="truncate font-medium text-slate-100">{title}</p>
        <p className="truncate text-xs text-slate-500">{subtitle}</p>
      </div>
    </header>
  );
}
