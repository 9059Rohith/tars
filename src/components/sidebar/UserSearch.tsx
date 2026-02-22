"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "convex/react";
import { Search } from "lucide-react";
import { api } from "../../../convex/_generated/api";
import { Input } from "@/components/ui/input";
import { UserAvatar } from "@/components/shared/UserAvatar";
import { Doc } from "../../../convex/_generated/dataModel";

interface UserSearchProps {
  onSelectUser: (userId: Doc<"users">["_id"]) => void;
}

export function UserSearch({ onSelectUser }: UserSearchProps) {
  const [query, setQuery] = useState("");
  const [debounced, setDebounced] = useState("");

  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebounced(query);
    }, 250);

    return () => clearTimeout(timeout);
  }, [query]);

  const allUsers = useQuery(api.users.getAllUsers as never) as Doc<"users">[] | undefined;
  const searched = useQuery(api.users.searchUsers as never, { query: debounced } as never) as
    | Doc<"users">[]
    | undefined;

  const users = useMemo(() => {
    if (!debounced.trim()) {
      return allUsers ?? [];
    }
    return searched ?? [];
  }, [allUsers, searched, debounced]);

  return (
    <div className="space-y-2 px-3">
      <div className="relative">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
        <Input
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="Search users..."
          className="pl-9"
        />
      </div>

      <div className="max-h-48 space-y-1 overflow-y-auto rounded-lg border border-white/5 bg-[#16161e]/70 p-2">
        {users.length === 0 ? (
          <div className="py-4 text-center text-xs text-slate-500">
            {debounced ? `No users found for '${debounced}'` : "No users yet"}
          </div>
        ) : (
          users.map((user) => (
            <button
              key={user._id}
              onClick={() => onSelectUser(user._id)}
              className="flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left transition-colors duration-150 hover:bg-white/5"
              type="button"
            >
              <UserAvatar name={user.name} imageUrl={user.imageUrl} isOnline={user.isOnline} className="h-8 w-8" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-slate-200">{user.name}</p>
                <p className="truncate text-xs text-slate-500">{user.email}</p>
              </div>
            </button>
          ))
        )}
      </div>
    </div>
  );
}
