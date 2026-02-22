import { format, isSameDay, isSameYear } from "date-fns";

export function formatMessageTime(timestamp: number): string {
  const date = new Date(timestamp);
  const now = new Date();

  if (isSameDay(date, now)) {
    return format(date, "h:mm a");
  }

  if (isSameYear(date, now)) {
    return format(date, "MMM d, h:mm a");
  }

  return format(date, "MMM d yyyy, h:mm a");
}
