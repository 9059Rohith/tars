"use client";

import { SmilePlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";

const emojis = ["👍", "❤️", "😂", "😮", "😢"];

interface ReactionPickerProps {
  onPick: (emoji: string) => void;
}

export function ReactionPicker({ onPick }: ReactionPickerProps) {
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="icon" className="h-7 w-7">
          <SmilePlus className="h-4 w-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="flex items-center gap-1">
        {emojis.map((emoji) => (
          <DropdownMenuItem key={emoji} className="cursor-pointer" onClick={() => onPick(emoji)}>
            <span className="text-base">{emoji}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
