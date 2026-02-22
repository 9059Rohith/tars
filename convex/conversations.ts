import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { Doc, Id } from "./_generated/dataModel";
import { getCurrentUser, requireCurrentUser } from "./users";

function isSameParticipants(a: Id<"users">[], b: Id<"users">[]): boolean {
  if (a.length !== b.length) {
    return false;
  }
  const setA = new Set(a);
  return b.every((id) => setA.has(id));
}

export const getOrCreateDM = mutation({
  args: { otherUserId: v.id("users") },
  handler: async (ctx, args) => {
    const me = await requireCurrentUser(ctx as never);

    const conversations = (await ctx.db.query("conversations").collect()) as Doc<"conversations">[];
    const existing = conversations.find(
      (conversation) =>
        !conversation.isGroup &&
        isSameParticipants(conversation.participantIds, [me._id, args.otherUserId]),
    );

    if (existing) {
      return existing._id;
    }

    return await ctx.db.insert("conversations", {
      participantIds: [me._id, args.otherUserId],
      isGroup: false,
      groupName: undefined,
      groupImage: undefined,
      lastMessageId: undefined,
      lastMessageTime: Date.now(),
    });
  },
});

export const getUserConversations = query({
  args: {},
  handler: async (ctx) => {
    const me = await getCurrentUser(ctx as never);
    if (!me) {
      return [];
    }
    const conversations = (await ctx.db.query("conversations").collect()) as Doc<"conversations">[];
    const mine = conversations
      .filter((conversation) => conversation.participantIds.includes(me._id))
      .sort((a, b) => b.lastMessageTime - a.lastMessageTime);

    const enriched = await Promise.all(
      mine.map(async (conversation) => {
        const participants = (await Promise.all(
          conversation.participantIds.map(async (participantId) => await ctx.db.get(participantId)),
        )) as Array<Doc<"users"> | null>;
        const validParticipants = participants.filter((participant) => participant !== null);
        const other = validParticipants.find((participant) => participant._id !== me._id) ?? null;

        const lastMessage = (conversation.lastMessageId
          ? await ctx.db.get(conversation.lastMessageId)
          : null) as Doc<"messages"> | null;

        return {
          ...conversation,
          participants: validParticipants,
          otherParticipant: other,
          lastMessage,
          subtitle: conversation.isGroup
            ? `${conversation.participantIds.length} members`
            : other?.isOnline
              ? "Online"
              : "Offline",
        };
      }),
    );

    return enriched;
  },
});

export const getConversationById = query({
  args: { conversationId: v.id("conversations") },
  handler: async (ctx, args) => {
    const me = await getCurrentUser(ctx as never);
    if (!me) {
      return null;
    }
    const conversation = (await ctx.db.get(args.conversationId)) as Doc<"conversations"> | null;

    if (!conversation || !conversation.participantIds.includes(me._id)) {
      return null;
    }

    const participants = (await Promise.all(
      conversation.participantIds.map(async (participantId) => await ctx.db.get(participantId)),
    )) as Array<Doc<"users"> | null>;

    return {
      ...conversation,
      participants: participants.filter((participant) => participant !== null),
    };
  },
});

export const createGroupConversation = mutation({
  args: {
    groupName: v.string(),
    participantIds: v.array(v.id("users")),
  },
  handler: async (ctx, args) => {
    const me = await requireCurrentUser(ctx as never);
    const uniqueParticipants = Array.from(new Set([me._id, ...args.participantIds]));

    const conversationId = await ctx.db.insert("conversations", {
      participantIds: uniqueParticipants,
      isGroup: true,
      groupName: args.groupName,
      groupImage: undefined,
      lastMessageId: undefined,
      lastMessageTime: Date.now(),
    });

    return conversationId;
  },
});

