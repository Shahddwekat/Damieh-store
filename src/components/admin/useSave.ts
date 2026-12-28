import { useState, useTransition } from "react";
import type { SaveResult } from "@/lib/dashboard-schemas";

// Sends a form to the server, and remembers what it answered
export function useSave() {
  const [result, setResult] = useState<SaveResult>({});
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, startSaving] = useTransition();

  function save(action: () => Promise<SaveResult>, onSaved?: () => void) {
    setIsSaved(false);
    startSaving(async () => {
      let answer: SaveResult | undefined;
      try {
        answer = await action();
      } catch {
        answer = { message: "في مشكلة بالاتصال. جربي كمان مرة." };
      }
      // An action that opens another page has no answer
      if (!answer) return;

      const isDone = !answer.message;
      setResult(answer);
      setIsSaved(isDone);
      if (isDone) onSaved?.();
    });
  }

  return {
    errors: result.errors ?? {},
    message: result.message,
    isSaved,
    isSaving,
    save,
    // A new change means the page isn't saved anymore
    clearSaved: () => setIsSaved(false),
  };
}

export type Saving = ReturnType<typeof useSave>;
