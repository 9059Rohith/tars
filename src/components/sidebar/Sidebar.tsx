"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { useRouter } from "next/navigation";
import { api } from "../../../convex/_generated/api";
import { SidebarHeader } from "@/components/sidebar/SidebarHeader";
import { UserSearch } from "@/components/sidebar/UserSearch";
import { ConversationList } from "@/components/sidebar/ConversationList";
import { SidebarFooter } from "@/components/sidebar/SidebarFooter";
import { NewGroupModal } from "@/components/modals/NewGroupModal";
import { ConversationSkeletonList } from "@/components/shared/SkeletonLoader";
import { EnrichedConversation } from "@/lib/types";
import { Button } from "@/components/ui/button";
import { Id } from "../../../convex/_generated/dataModel";

interface SidebarProps {
  activeConversationId?: string;
  className?: string;
}

export function Sidebar({ activeConversationId, className }: SidebarProps) {
  const router = useRouter();
  const [openGroupModal, setOpenGroupModal] = useState(false);
  const conversations = useQuery(api.conversations.getUserConversations as never) as
    | EnrichedConversation[]
    | undefined;
  const unreadCounts = (useQuery(api.readReceipts.getAllUnreadCounts as never) as
    | Record<string, number>
    | undefined) ?? {};
  const getOrCreateDM = useMutation(api.conversations.getOrCreateDM as never) as unknown as (args: {
    otherUserId: Id<"users">;
  }) => Promise<Id<"conversations">>;

  const handleSelectUser = async (userId: Id<"users">) => {
    const conversationId = await getOrCreateDM({ otherUserId: userId });
    router.push(`/chat/${conversationId}`);
  };

  return (
    <aside className={`flex h-full w-full flex-col bg-[#13131a] ${className ?? ""}`}>
      <SidebarHeader onNewGroup={() => setOpenGroupModal(true)} />

      <div className="space-y-3 py-3">
        <UserSearch onSelectUser={(userId) => void handleSelectUser(userId)} />

        <div className="px-3">
          <div className="mb-2 flex items-center justify-between">
            <h2 className="text-xs uppercase tracking-wider text-slate-500">Conversations</h2>
          </div>

          {conversations === undefined ? (
            <ConversationSkeletonList />
          ) : conversations.length === 0 ? (
            <div className="rounded-xl border border-white/10 bg-white/[0.02] p-6 text-center">
              <p className="mb-3 text-sm text-slate-400">
                No conversations yet. Find someone to chat with!
              </p>
              <Button variant="secondary" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
                Browse users
              </Button>
            </div>
          ) : (
            <ConversationList
              conversations={conversations}
              activeConversationId={activeConversationId}
              unreadCounts={unreadCounts}
            />
          )}
        </div>
      </div>

      <div className="mt-auto">
        <SidebarFooter />
      </div>

      <NewGroupModal
        open={openGroupModal}
        onOpenChange={setOpenGroupModal}
        onCreated={(conversationId) => router.push(`/chat/${conversationId}`)}
      />
    </aside>
  );
}

