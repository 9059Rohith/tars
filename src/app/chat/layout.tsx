"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import { useMutation } from "convex/react";
import { useUser } from "@clerk/nextjs";
import { api } from "../../../convex/_generated/api";
import { Sidebar } from "@/components/sidebar/Sidebar";

interface ChatLayoutProps {
  children: React.ReactNode;
}

export default function ChatLayout({ children }: ChatLayoutProps) {
  const pathname = usePathname();
  const { isLoaded, isSignedIn } = useUser();
  const syncUser = useMutation(api.users.syncUser as never) as unknown as () => Promise<unknown>;
  const setOnlineStatus = useMutation(api.users.setOnlineStatus as never) as unknown as (args: {
    isOnline: boolean;
  }) => Promise<unknown>;

  const conversationId = pathname.startsWith("/chat/") ? pathname.split("/")[2] : undefined;
  const isConversationRoute = Boolean(conversationId);

  useEffect(() => {
    if (!isLoaded || !isSignedIn) {
      return;
    }

    const safeSyncUser = async () => {
      try {
        await syncUser();
      } catch (error) {
        console.error("Failed to sync user:", error);
      }
    };

    const safeSetOnline = async (online: boolean) => {
      try {
        await setOnlineStatus({ isOnline: online });
      } catch (error) {
        console.error("Failed to set online status:", error);
      }
    };

    void safeSyncUser();
    void safeSetOnline(true);

    const onBeforeUnload = () => {
      void safeSetOnline(false);
    };

    const onVisibility = () => {
      void safeSetOnline(!document.hidden);
    };

    window.addEventListener("beforeunload", onBeforeUnload);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      window.removeEventListener("beforeunload", onBeforeUnload);
      document.removeEventListener("visibilitychange", onVisibility);
      void safeSetOnline(false);
    };
  }, [isLoaded, isSignedIn, syncUser, setOnlineStatus]);

  return (
    <div className="h-screen w-full bg-[#0f0f13] md:grid md:grid-cols-[320px_1fr]">
      <div className={`${isConversationRoute ? "hidden" : "block"} h-full md:block`}>
        <Sidebar activeConversationId={conversationId} />
      </div>
      <div className={`${isConversationRoute ? "block" : "hidden"} h-full md:block`}>{children}</div>
    </div>
  );
}

