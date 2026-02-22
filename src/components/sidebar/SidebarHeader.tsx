"use client";

import { MessageSquarePlus } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SidebarHeaderProps {
  onNewGroup: () => void;
}

export function SidebarHeader({ onNewGroup }: SidebarHeaderProps) {
  return (
    <div className="relative border-b border-white/5 px-4 py-4">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-10 bg-gradient-to-b from-indigo-500/10 to-transparent" />
      <div className="relative flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">Realtime Messaging</p>
          <h1 className="text-xl font-semibold tracking-tight text-slate-100">TarsChat</h1>
        </div>
        <Button size="sm" variant="secondary" onClick={onNewGroup}>
          <MessageSquarePlus className="mr-2 h-4 w-4" />
          New Group
        </Button>
      </div>
    </div>
  );
}
