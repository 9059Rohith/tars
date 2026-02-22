import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { getCurrentUser, requireCurrentUser } from "./users";

export const markAsRead = mutation({
  args: {
    conversationId: v.id("conversations"),
    lastMessageId: v.optional(v.id("messages")),
  },
  handler: async (ctx, args) => {
    const me = await getCurrentUser(ctx as never);
    if (!me) {
      return null;
    }
    const existingCandidates = await ctx.db
      .query("readReceipts")
      .withIndex("by_conversationId_userId", (q) => q.eq("conversationId", args.conversationId))
      .collect();
    const existing = existingCandidates.find((item) => item.userId === me._id);

    const payload = {
      conversationId: args.conversationId,
      userId: me._id,
      lastReadMessageId: args.lastMessageId,
      lastReadTime: Date.now(),
    };

    if (existing) {
      await ctx.db.patch(existing._id, payload);
      return existing._id;
    }

    return await ctx.db.insert("readReceipts", payload);
  },
});

export const getUnreadCount = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const me = await getCurrentUser(ctx as never);
    if (!me) {
      return 0;
    }
    const receiptCandidates = await ctx.db
      .query("readReceipts")
      .withIndex("by_conversationId_userId", (q) => q.eq("conversationId", args.conversationId))
      .collect();
    const receipt = receiptCandidates.find((item) => item.userId === me._id);

    const messages = await ctx.db
      .query("messages")
      .withIndex("by_conversationId", (q) => q.eq("conversationId", args.conversationId))
      .collect();

    const lastReadTime = receipt?.lastReadTime ?? 0;
    return messages.filter((message) => message._creationTime > lastReadTime && message.senderId !== me._id)
      .length;
  },
});

export const getAllUnreadCounts = query({
  args: {},
  handler: async (ctx) => {
    const me = await getCurrentUser(ctx as never);
    if (!me) {
      return {};
    }
    const conversations = await ctx.db.query("conversations").collect();
    const mine = conversations.filter((conversation) => conversation.participantIds.includes(me._id));

    const entries = await Promise.all(
      mine.map(async (conversation) => {
        const receiptCandidates = await ctx.db
          .query("readReceipts")
          .withIndex("by_conversationId_userId", (q) => q.eq("conversationId", conversation._id))
          .collect();
        const receipt = receiptCandidates.find((item) => item.userId === me._id);

        const messages = await ctx.db
          .query("messages")
          .withIndex("by_conversationId", (q) => q.eq("conversationId", conversation._id))
          .collect();

        const lastReadTime = receipt?.lastReadTime ?? 0;
        const unread = messages.filter(
          (message) => message._creationTime > lastReadTime && message.senderId !== me._id,
        ).length;

        return [conversation._id, unread] as const;
      }),
    );

    return Object.fromEntries(entries);
  },
});

