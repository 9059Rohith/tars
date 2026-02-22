import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";
import { getCurrentUser, requireCurrentUser } from "./users";

export const sendMessage = mutation({
  args: {
    conversationId: v.id("conversations"),
    content: v.string(),
  },
  handler: async (ctx, args) => {
    const me = await requireCurrentUser(ctx as never);
    const conversation = (await ctx.db.get(args.conversationId)) as Doc<"conversations"> | null;
    if (!conversation || !conversation.participantIds.includes(me._id)) {
      throw new Error("Conversation not found");
    }

    const trimmed = args.content.trim();
    if (!trimmed) {
      throw new Error("Message cannot be empty");
    }

    const messageId = await ctx.db.insert("messages", {
      conversationId: args.conversationId,
      senderId: me._id,
      content: trimmed,
      isDeleted: false,
      reactions: [],
    });

    await ctx.db.patch(args.conversationId, {
      lastMessageId: messageId,
      lastMessageTime: Date.now(),
    });

    const typingCandidates = (await ctx.db
      .query("typingIndicators")
      .withIndex("by_userId_conversationId", (q) => q.eq("userId", me._id))
      .collect()) as Doc<"typingIndicators">[];
    const typing = typingCandidates.find(
      (item) => item.conversationId === args.conversationId,
    );

    if (typing) {
      await ctx.db.patch(typing._id, {
        isTyping: false,
        updatedAt: Date.now(),
      });
    }

    return messageId;
  },
});

export const getMessages = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const me = await getCurrentUser(ctx as never);
    if (!me) {
      return [];
    }
    const conversation = (await ctx.db.get(args.conversationId)) as Doc<"conversations"> | null;

    if (!conversation || !conversation.participantIds.includes(me._id)) {
      return [];
    }

    const messages = (await ctx.db
      .query("messages")
      .withIndex("by_conversationId", (q) => q.eq("conversationId", args.conversationId))
      .collect()) as Doc<"messages">[];

    const withSender = await Promise.all(
      messages.map(async (message) => ({
        ...message,
        sender: await ctx.db.get(message.senderId),
      })),
    );

    return withSender;
  },
});

export const deleteMessage = mutation({
  args: { messageId: v.id("messages") },
  handler: async (ctx, args) => {
    const me = await requireCurrentUser(ctx as never);
    const message = (await ctx.db.get(args.messageId)) as Doc<"messages"> | null;

    if (!message || message.senderId !== me._id) {
      throw new Error("Forbidden");
    }

    await ctx.db.patch(args.messageId, {
      content: "",
      isDeleted: true,
      reactions: [],
    });

    return true;
  },
});

export const addReaction = mutation({
  args: {
    messageId: v.id("messages"),
    emoji: v.string(),
  },
  handler: async (ctx, args) => {
    const me = await requireCurrentUser(ctx as never);
    const message = (await ctx.db.get(args.messageId)) as Doc<"messages"> | null;

    if (!message) {
      throw new Error("Message not found");
    }

    const reactions = [...message.reactions];
    const reactionIndex = reactions.findIndex((reaction) => reaction.emoji === args.emoji);

    if (reactionIndex === -1) {
      reactions.push({ emoji: args.emoji, userIds: [me._id] });
    } else {
      const target = reactions[reactionIndex];
      const hasUser = target.userIds.includes(me._id);

      if (hasUser) {
        const userIds = target.userIds.filter((userId: Id<"users">) => userId !== me._id);
        if (userIds.length === 0) {
          reactions.splice(reactionIndex, 1);
        } else {
          reactions[reactionIndex] = { ...target, userIds };
        }
      } else {
        reactions[reactionIndex] = {
          ...target,
          userIds: [...target.userIds, me._id],
        };
      }
    }

    await ctx.db.patch(args.messageId, { reactions });
    return true;
  },
});

