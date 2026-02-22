"use client";

import { useQuery } from "convex/react";
import { api } from "../../convex/_generated/api";
import { Doc } from "../../convex/_generated/dataModel";

export function useCurrentUser() {
  return useQuery(api.users.getMe as never) as Doc<"users"> | undefined;
}
