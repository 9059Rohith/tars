import { Doc, Id } from "../../convex/_generated/dataModel";

export interface EnrichedConversation extends Doc<"conversations"> {
  participants: Doc<"users">[];
  otherParticipant: Doc<"users"> | null;
  lastMessage: Doc<"messages"> | null;
  subtitle: string;
}

export interface MessageWithSender extends Doc<"messages"> {
  sender: Doc<"users"> | null;
}

export type UserId = Id<"users">;
export type ConversationId = Id<"conversations">;
