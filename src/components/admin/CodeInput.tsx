"use client";

import { useEffect, useRef, useState } from "react";
import { codeLength, readCode } from "@/lib/login-code";

type CodeInputProps = {
  // The last answer from the server. A wrong code empties the boxes.
  answer: { isCodeWrong?: boolean };
};

// Looks like a box for each digit, but it's one field lying over them. So
// pasting, deleting, and filling the code from the phone's keyboard all work.
export default function CodeInput({ answer }: CodeInputProps) {
  const input = useRef<HTMLInputElement>(null);
  const [code, setCode] = useState("");
  const [lastAnswer, setLastAnswer] = useState(answer);

  if (answer !== lastAnswer) {
    setLastAnswer(answer);
    if (answer.isCodeWrong) setCode("");
  }

  useEffect(() => {
    if (answer.isCodeWrong) input.current?.focus();
  }, [answer]);

  return (
    <label className="block font-medium">
      الكود
      <span dir="ltr" className="group relative mt-2 flex gap-1.5 sm:gap-2">
        {Array.from({ length: codeLength }, (_, index) => (
          <span
            key={index}
            aria-hidden="true"
            className={`flex h-14 min-w-0 flex-1 items-center justify-center rounded-md border-2 bg-surface text-2xl font-bold ${
              index === Math.min(code.length, codeLength - 1)
                ? "border-ink/20 group-focus-within:border-brand"
                : code[index]
                  ? "border-ink/40"
                  : "border-ink/20"
            }`}
          >
            {code[index]}
          </span>
        ))}
        <input
          ref={input}
          type="text"
          name="code"
          required
          autoFocus
          inputMode="numeric"
          autoComplete="one-time-code"
          value={code}
          onChange={(event) =>
            setCode(readCode(event.target.value).slice(0, codeLength))
          }
          // The next digit always goes at the end
          onSelect={(event) => {
            const { value } = event.currentTarget;
            event.currentTarget.setSelectionRange(value.length, value.length);
          }}
          className="absolute inset-0 w-full cursor-text bg-transparent text-transparent caret-transparent outline-none selection:bg-transparent"
        />
      </span>
    </label>
  );
}
