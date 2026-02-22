"use client";

import { useMemo, useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Doc, Id } from "../../../convex/_generated/dataModel";

interface NewGroupModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onCreated: (conversationId: string) => void;
}

export function NewGroupModal({ open, onOpenChange, onCreated }: NewGroupModalProps) {
  const [groupName, setGroupName] = useState("");
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const users = (useQuery(api.users.getAllUsers as never) as Doc<"users">[] | undefined) ?? [];
  const createGroup = useMutation(api.conversations.createGroupConversation as never) as unknown as (args: {
    groupName: string;
    participantIds: Id<"users">[];
  }) => Promise<Id<"conversations">>;

  const selectedIds = useMemo(() => {
    return Object.entries(selected)
      .filter(([, value]) => value)
      .map(([id]) => id as Id<"users">);
  }, [selected]);

  const handleSubmit = async () => {
    if (!groupName.trim() || selectedIds.length === 0) {
      return;
    }

    const conversationId = await createGroup({
      groupName: groupName.trim(),
      participantIds: selectedIds,
    });

    setGroupName("");
    setSelected({});
    onOpenChange(false);
    onCreated(conversationId);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Create New Group</DialogTitle>
          <DialogDescription>Select participants and set a group name.</DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="group-name">Group name</Label>
            <Input
              id="group-name"
              value={groupName}
              onChange={(event) => setGroupName(event.target.value)}
              placeholder="Design Team"
            />
          </div>

          <div className="max-h-56 space-y-2 overflow-y-auto rounded-lg border border-white/10 p-3">
            {users.map((user) => (
              <label key={user._id} className="flex cursor-pointer items-center gap-2 rounded-md p-2 hover:bg-white/5">
                <Checkbox
                  checked={Boolean(selected[user._id])}
                  onCheckedChange={(value) =>
                    setSelected((prev) => ({
                      ...prev,
                      [user._id]: value === true,
                    }))
                  }
                />
                <span className="text-sm text-slate-200">{user.name}</span>
              </label>
            ))}
          </div>
        </div>

        <DialogFooter className="mt-4">
          <Button variant="secondary" onClick={() => onOpenChange(false)}>
            Cancel
          </Button>
          <Button onClick={() => void handleSubmit()}>Create Group</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

