"use client";

import { Button } from "@/components/ui/button";
import { useUi } from "@/lib/ui";

export function OpenChatButton() {
  const open = useUi((s) => s.open);
  return (
    <Button variant="secondary" className="mt-4" onClick={() => open("chat")}>
      Open chat
    </Button>
  );
}
