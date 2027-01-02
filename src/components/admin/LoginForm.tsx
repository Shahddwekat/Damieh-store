"use client";

import { useActionState, useEffect, useState } from "react";
import {
  checkCode,
  login,
  resendCode,
  type LoginState,
} from "@/app/admin/actions";
import PasswordInput from "@/components/admin/PasswordInput";
import { inputStyle } from "@/components/FormField";

const submitButton =
  "min-h-12 w-full rounded-md bg-action font-medium text-white transition-colors hover:bg-action-dark disabled:opacity-60";
const textButton =
  "min-h-11 underline underline-offset-4 hover:text-action disabled:no-underline disabled:opacity-60";

function ErrorText({ children }: { children: string }) {
  if (!children) return null;
  return (
    <p role="alert" className="font-medium text-error">
      {children}
    </p>
  );
}

export default function LoginForm() {
  // Coming back from the code starts the password step again
  const [round, setRound] = useState(0);
  return <Steps key={round} onRestart={() => setRound(round + 1)} />;
}

function Steps({ onRestart }: { onRestart: () => void }) {
  const [state, action, isPending] = useActionState<LoginState, FormData>(
    login,
    { error: "" },
  );

  if (state.email) return <CodeStep first={state} onRestart={onRestart} />;

  return (
    <form action={action} className="mt-8 space-y-5">
      <label className="block font-medium">
        الإيميل
        <input
          type="email"
          name="email"
          required
          dir="ltr"
          autoComplete="username"
          className={inputStyle}
        />
      </label>
      <PasswordInput
        label="كلمة السر"
        name="password"
        autoComplete="current-password"
      />
      <ErrorText>{state.error}</ErrorText>
      <button type="submit" disabled={isPending} className={submitButton}>
        {isPending ? "ثانية وحدة..." : "دخول"}
      </button>
    </form>
  );
}

type CodeStepProps = {
  first: LoginState;
  onRestart: () => void;
};

function CodeStep({ first, onRestart }: CodeStepProps) {
  const [sent, resend, isSending] = useActionState(resendCode, first);
  const [state, action, isPending] = useActionState(checkCode, { error: "" });

  return (
    <div className="mt-6">
      {!sent.error && (
        <p role="status" className="text-center leading-7">
          بعتنا كود على{" "}
          <bdi dir="ltr" className="font-medium">
            {sent.email}
          </bdi>
          . إذا ما لقيتيه، شوفي الـ Spam.
        </p>
      )}
      <ErrorText>{sent.error}</ErrorText>

      <form action={action} className="mt-5 space-y-5">
        <input type="hidden" name="email" value={sent.email} />
        <label className="block font-medium">
          الكود
          <input
            type="text"
            name="code"
            required
            autoFocus
            dir="ltr"
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={12}
            className={`${inputStyle} text-center text-2xl font-bold tracking-[0.3em]`}
          />
        </label>
        <ErrorText>{state.error}</ErrorText>
        <button type="submit" disabled={isPending} className={submitButton}>
          {isPending ? "ثانية وحدة..." : "دخول"}
        </button>
      </form>

      <div className="mt-3 flex flex-wrap justify-between gap-x-4">
        <form action={resend}>
          <input type="hidden" name="email" value={sent.email} />
          <ResendButton key={sent.sentAt} isSending={isSending} />
        </form>
        <button type="button" onClick={onRestart} className={textButton}>
          رجوع
        </button>
      </div>
    </div>
  );
}

// Supabase sends one code a minute at most
function ResendButton({ isSending }: { isSending: boolean }) {
  const [seconds, setSeconds] = useState(60);

  useEffect(() => {
    if (seconds === 0) return;
    const timer = setTimeout(() => setSeconds(seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [seconds]);

  return (
    <button
      type="submit"
      disabled={isSending || seconds > 0}
      className={textButton}
    >
      {seconds > 0 ? `كود جديد بعد ${seconds} ثانية` : "ابعتي كود جديد"}
    </button>
  );
}
