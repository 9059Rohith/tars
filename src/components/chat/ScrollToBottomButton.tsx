"use client";

import { ArrowDown } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ScrollToBottomButtonProps {
  onClick: () => void;
}

export function ScrollToBottomButton({ onClick }: ScrollToBottomButtonProps) {
  return (
    <div className="pointer-events-none absolute bottom-24 left-1/2 z-20 -translate-x-1/2">
      <Button className="pointer-events-auto h-9 rounded-full px-4 shadow-lg" onClick={onClick}>
        <ArrowDown className="mr-1 h-4 w-4" />
        New messages
      </Button>
    </div>
  );
}
