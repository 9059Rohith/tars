"use client";

import { FormEvent, useState } from "react";
import { SendHorizonal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

interface MessageInputProps {
  onSend: (content: string) => Promise<void>;
  onType: () => void;
  onStopTyping: () => Promise<void>;
  isDisabled?: boolean;
}

export function MessageInput({ onSend, onType, onStopTyping, isDisabled }: MessageInputProps) {
  const [content, setContent] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    if (!content.trim() || isDisabled) {
      return;
    }

    const next = content;
    setContent("");
    await onSend(next);
    await onStopTyping();
  };

  return (
    <form onSubmit={(event) => void handleSubmit(event)} className="border-t border-white/10 bg-[#16161e] p-3">
      <div className="flex items-end gap-2">
        <Textarea
          placeholder="Type your message..."
          value={content}
          onChange={(event) => {
            setContent(event.target.value);
            void onType();
          }}
          rows={1}
          className="max-h-36 min-h-10 resize-none"
        />
        <Button type="submit" size="icon" className="h-10 w-10" disabled={isDisabled || !content.trim()}>
          <SendHorizonal className="h-4 w-4" />
        </Button>
      </div>
    </form>
  );
}
