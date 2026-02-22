import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser, requireCurrentUser } from "./users";

export const setTyping = mutation({
  args: {
    conversationId: v.id("conversations"),
    isTyping: v.boolean(),
  },
  handler: async (ctx, args) => {
    const me = await getCurrentUser(ctx as never);
    if (!me) {
      return null;
    }
    const existingCandidates = await ctx.db
      .query("typingIndicators")
      .withIndex("by_userId_conversationId", (q) => q.eq("userId", me._id))
      .collect();
    const existing = existingCandidates.find(
      (item) => item.conversationId === args.conversationId,
    );

    const payload = {
      conversationId: args.conversationId,
      userId: me._id,
      isTyping: args.isTyping,
      updatedAt: Date.now(),
    };

    if (existing) {
      await ctx.db.patch(existing._id, payload);
      return existing._id;
    }

    return await ctx.db.insert("typingIndicators", payload);
  },
});

export const getTypingUsers = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const me = await getCurrentUser(ctx as never);
    if (!me) {
      return [];
    }
    const now = Date.now();
    const indicators = await ctx.db
      .query("typingIndicators")
      .withIndex("by_conversationId", (q) => q.eq("conversationId", args.conversationId))
      .collect();

    const active = indicators.filter(
      (indicator) =>
        indicator.userId !== me._id && indicator.isTyping && now - indicator.updatedAt <= 3000,
    );

    const users = await Promise.all(active.map(async (item) => await ctx.db.get(item.userId)));
    return users.filter((user) => user !== null);
  },
});

