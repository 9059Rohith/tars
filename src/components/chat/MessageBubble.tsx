"use client";

import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { formatMessageTime } from "@/lib/formatTime";
import { MessageWithSender } from "@/lib/types";
import { ReactionPicker } from "@/components/chat/ReactionPicker";
import { Id } from "../../../convex/_generated/dataModel";

interface MessageBubbleProps {
  message: MessageWithSender;
  isOwn: boolean;
  currentUserId?: Id<"users">;
  onDelete: (messageId: string) => void;
  onReact: (messageId: string, emoji: string) => void;
}

export function MessageBubble({ message, isOwn, currentUserId, onDelete, onReact }: MessageBubbleProps) {
  return (
    <div className={cn("group flex w-full", isOwn ? "justify-end" : "justify-start")}>
      <div className={cn("max-w-[78%]", isOwn ? "animate-message-in-right" : "animate-message-in-left")}>
        <div
          className={cn(
            "relative rounded-2xl border px-3 py-2 transition-all duration-150",
            isOwn
              ? "border-indigo-400/30 bg-gradient-to-r from-indigo-500/20 to-violet-500/20"
              : "border-white/10 bg-[#1e1e2e]",
          )}
        >
          <div className="absolute -top-3 right-1 opacity-0 transition-opacity duration-150 group-hover:opacity-100">
            <div className="flex items-center gap-1 rounded-md border border-white/10 bg-[#202030] p-0.5">
              <ReactionPicker onPick={(emoji) => onReact(message._id, emoji)} />
              {isOwn ? (
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 text-slate-400 hover:text-rose-400"
                  onClick={() => onDelete(message._id)}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              ) : null}
            </div>
          </div>

          {message.isDeleted ? (
            <p className="italic text-slate-500">This message was deleted</p>
          ) : (
            <p className="whitespace-pre-wrap break-words text-sm text-slate-100">{message.content}</p>
          )}

          <div className="mt-1 text-right text-[11px] text-slate-500">{formatMessageTime(message._creationTime)}</div>
        </div>

        {message.reactions.length > 0 ? (
          <div className={cn("mt-1 flex flex-wrap gap-1", isOwn ? "justify-end" : "justify-start")}>
            {message.reactions.map((reaction) => {
              const reacted = currentUserId ? reaction.userIds.includes(currentUserId) : false;
              return (
                <button
                  key={`${message._id}-${reaction.emoji}`}
                  onClick={() => onReact(message._id, reaction.emoji)}
                  className={cn(
                    "rounded-full border px-2 py-0.5 text-xs transition-colors duration-150",
                    reacted
                      ? "border-indigo-500 bg-indigo-500/30 text-indigo-100"
                      : "border-white/10 bg-white/5 text-slate-300",
                  )}
                  type="button"
                >
                  {reaction.emoji} {reaction.userIds.length}
                </button>
              );
            })}
          </div>
        ) : null}
      </div>
    </div>
  );
}
