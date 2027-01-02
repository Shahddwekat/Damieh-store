"use client";

import { useActionState, useState } from "react";
import {
  checkCode,
  login,
  requestCode,
  resetPassword,
  type LoginState,
} from "@/app/admin/actions";
import PasswordInput from "@/components/admin/PasswordInput";
import ResendButton from "@/components/admin/ResendButton";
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
  const [hasForgotten, setHasForgotten] = useState(false);

  if (hasForgotten) {
    return <ForgotPassword onRestart={() => setHasForgotten(false)} />;
  }
  return (
    <Steps
      key={round}
      onRestart={() => setRound(round + 1)}
      onForgot={() => setHasForgotten(true)}
    />
  );
}

type StepsProps = {
  onRestart: () => void;
  onForgot: () => void;
};

function Steps({ onRestart, onForgot }: StepsProps) {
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
      <button
        type="button"
        onClick={onForgot}
        className={`${textButton} mx-auto block`}
      >
        نسيت كلمة السر
      </button>
    </form>
  );
}

type CodeStepProps = {
  first: LoginState;
  onRestart: () => void;
};

function CodeStep({ first, onRestart }: CodeStepProps) {
  const [sent, resend, isSending] = useActionState(requestCode, first);
  const [state, action, isPending] = useActionState(checkCode, { error: "" });

  return (
    <div className="mt-6">
      <SentText sent={sent} />

      <form action={action} className="mt-5 space-y-5">
        <input type="hidden" name="email" value={sent.email} />
        <CodeInput />
        <ErrorText>{state.error}</ErrorText>
        <button type="submit" disabled={isPending} className={submitButton}>
          {isPending ? "ثانية وحدة..." : "دخول"}
        </button>
      </form>

      <CodeLinks
        sent={sent}
        resend={resend}
        isSending={isSending}
        onRestart={onRestart}
      />
    </div>
  );
}

function SentText({ sent }: { sent: LoginState }) {
  if (sent.error) return <ErrorText>{sent.error}</ErrorText>;
  return (
    <p role="status" className="text-center leading-7">
      بعتنا كود على{" "}
      <bdi dir="ltr" className="font-medium">
        {sent.email}
      </bdi>
      . إذا ما لقيتيه، شوفي الـ Spam.
    </p>
  );
}

function CodeInput() {
  // Kept here, so another mistake in the form doesn't empty it
  const [code, setCode] = useState("");

  return (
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
        value={code}
        onChange={(event) => setCode(event.target.value)}
        className={`${inputStyle} text-center text-2xl font-bold tracking-[0.3em]`}
      />
    </label>
  );
}

type CodeLinksProps = {
  sent: LoginState;
  resend: (form: FormData) => void;
  isSending: boolean;
  onRestart: () => void;
};

function CodeLinks({ sent, resend, isSending, onRestart }: CodeLinksProps) {
  return (
    <div className="mt-3 flex flex-wrap justify-between gap-x-4">
      <form action={resend}>
        <input type="hidden" name="email" value={sent.email} />
        <ResendButton key={sent.sentAt} isSending={isSending} />
      </form>
      <button type="button" onClick={onRestart} className={textButton}>
        رجوع
      </button>
    </div>
  );
}

function ForgotPassword({ onRestart }: { onRestart: () => void }) {
  const [sent, send, isSending] = useActionState<LoginState, FormData>(
    requestCode,
    { error: "" },
  );

  if (sent.email) {
    return (
      <NewPassword
        sent={sent}
        resend={send}
        isSending={isSending}
        onRestart={onRestart}
      />
    );
  }

  return (
    <form action={send} className="mt-6 space-y-5">
      <p className="text-center leading-7">
        اكتبي إيميلك، وبنبعتلك كود لتحطي كلمة سر جديدة.
      </p>
      <label className="block font-medium">
        الإيميل
        <input
          type="email"
          name="email"
          required
          autoFocus
          dir="ltr"
          autoComplete="username"
          className={inputStyle}
        />
      </label>
      <button type="submit" disabled={isSending} className={submitButton}>
        {isSending ? "ثانية وحدة..." : "ابعتي الكود"}
      </button>
      <button
        type="button"
        onClick={onRestart}
        className={`${textButton} mx-auto block`}
      >
        رجوع
      </button>
    </form>
  );
}

function NewPassword(links: CodeLinksProps) {
  const [state, action, isPending] = useActionState(resetPassword, {
    error: "",
  });

  return (
    <div className="mt-6">
      <SentText sent={links.sent} />
      <form action={action} className="mt-5 space-y-5">
        {/* Tells the browser whose password to save */}
        <input
          type="hidden"
          name="email"
          autoComplete="username"
          value={links.sent.email}
        />
        <CodeInput />
        <PasswordInput
          label="كلمة السر الجديدة (10 أحرف على الأقل)"
          name="password"
          autoComplete="new-password"
          minLength={10}
        />
        <PasswordInput
          label="الجديدة مرة ثانية"
          name="repeat"
          autoComplete="new-password"
          minLength={10}
        />
        <ErrorText>{state.error}</ErrorText>
        <button type="submit" disabled={isPending} className={submitButton}>
          {isPending ? "ثانية وحدة..." : "احفظي وادخلي"}
        </button>
      </form>
      <CodeLinks {...links} />
    </div>
  );
}
