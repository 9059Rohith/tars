"use client";

import { SignOutButton } from "@clerk/nextjs";
import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCurrentUser } from "@/hooks/useCurrentUser";
import { UserAvatar } from "@/components/shared/UserAvatar";

export function SidebarFooter() {
  const me = useCurrentUser();

  if (!me) {
    return null;
  }

  return (
    <div className="border-t border-white/5 p-3">
      <div className="flex items-center justify-between rounded-xl border border-white/10 bg-white/[0.03] p-2">
        <div className="flex min-w-0 items-center gap-2">
          <UserAvatar name={me.name} imageUrl={me.imageUrl} isOnline={me.isOnline} className="h-9 w-9" />
          <div className="min-w-0">
            <p className="truncate text-sm font-medium text-slate-200">{me.name}</p>
            <p className="truncate text-xs text-slate-500">{me.email}</p>
          </div>
        </div>
        <SignOutButton>
          <Button variant="ghost" size="icon" className="h-8 w-8">
            <LogOut className="h-4 w-4" />
          </Button>
        </SignOutButton>
      </div>
    </div>
  );
}
