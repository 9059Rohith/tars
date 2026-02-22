"use client";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

interface UserAvatarProps {
  name: string;
  imageUrl?: string;
  isOnline?: boolean;
  className?: string;
}

function initials(name: string): string {
  return name
    .split(" ")
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export function UserAvatar({ name, imageUrl, isOnline, className }: UserAvatarProps) {
  return (
    <div className="relative">
      <Avatar className={cn("h-10 w-10 border border-white/10", className)}>
        {imageUrl ? <AvatarImage src={imageUrl} alt={name} /> : null}
        <AvatarFallback>{initials(name)}</AvatarFallback>
      </Avatar>
      {typeof isOnline === "boolean" ? (
        <span
          className={cn(
            "absolute bottom-0 right-0 h-3 w-3 rounded-full border-2 border-[#16161e]",
            isOnline ? "bg-green-500 shadow-[0_0_10px_#22c55e]" : "bg-slate-500",
          )}
        />
      ) : null}
    </div>
  );
}
