import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Doc } from "./_generated/dataModel";

type UserCtx = {
  auth: { getUserIdentity: () => Promise<{ subject: string; email?: string; name?: string; pictureUrl?: string } | null> };
  db: {
    query: (table: "users") => {
      withIndex: (
        indexName: "by_clerkId",
        builder: (q: { eq: (field: "clerkId", value: string) => unknown }) => unknown,
      ) => { unique: () => Promise<Doc<"users"> | null> };
    };
  };
};

export async function getCurrentUser(ctx: UserCtx): Promise<Doc<"users"> | null> {
  const identity = await ctx.auth.getUserIdentity();
  if (!identity) {
    return null;
  }

  const user = await ctx.db
    .query("users")
    .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
    .unique();

  return user;
}

export async function requireCurrentUser(ctx: UserCtx): Promise<Doc<"users">> {
  const user = await getCurrentUser(ctx);

  if (!user) {
    throw new Error("Unauthorized");
  }

  return user;
}

export const syncUser = mutation({
  args: {},
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) {
      return null;
    }

    const now = Date.now();
    const existing = await ctx.db
      .query("users")
      .withIndex("by_clerkId", (q) => q.eq("clerkId", identity.subject))
      .unique();

    const payload = {
      clerkId: identity.subject,
      name: identity.name ?? identity.email?.split("@")[0] ?? "Anonymous",
      email: identity.email ?? `${identity.subject}@unknown.local`,
      imageUrl: identity.pictureUrl ?? "",
      isOnline: true,
      lastSeen: now,
    };

    if (existing) {
      await ctx.db.patch(existing._id, payload);
      return existing._id;
    }

    return await ctx.db.insert("users", payload);
  },
});

export const getMe = query({
  args: {},
  handler: async (ctx) => {
    return await getCurrentUser(ctx as never);
  },
});

export const getAllUsers = query({
  args: {},
  handler: async (ctx) => {
    const me = await getCurrentUser(ctx as never);
    if (!me) {
      return [];
    }
    const users = await ctx.db.query("users").collect();

    return users
      .filter((user) => user._id !== me._id)
      .sort((a, b) => {
        if (a.isOnline !== b.isOnline) {
          return a.isOnline ? -1 : 1;
        }
        return a.name.localeCompare(b.name);
      });
  },
});

export const searchUsers = query({
  args: { query: v.string() },
  handler: async (ctx, args) => {
    const me = await getCurrentUser(ctx as never);
    if (!me) {
      return [];
    }
    const normalized = args.query.toLowerCase().trim();
    const users = await ctx.db.query("users").collect();

    return users.filter(
      (user) => user._id !== me._id && user.name.toLowerCase().includes(normalized),
    );
  },
});

export const setOnlineStatus = mutation({
  args: { isOnline: v.boolean() },
  handler: async (ctx, args) => {
    const me = await getCurrentUser(ctx as never);
    if (!me) {
      return false;
    }
    await ctx.db.patch(me._id, {
      isOnline: args.isOnline,
      lastSeen: Date.now(),
    });
    return true;
  },
});

export const getUserById = query({
  args: { userId: v.id("users") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.userId);
  },
});

