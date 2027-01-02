"use client";

import { useActionState, useState, type ComponentProps } from "react";
import {
  changeEmail,
  changePassword,
  confirmEmail,
  type EmailState,
} from "@/app/admin/(panel)/account/actions";
import PasswordInput from "@/components/admin/PasswordInput";
import FormField, { inputStyle } from "@/components/FormField";

const box = "rounded-lg border border-ink/10 bg-surface p-5 md:p-6";

type InputProps = ComponentProps<"input"> & { label: string };

function Input({ label, ...input }: InputProps) {
  return (
    <FormField label={label}>
      {(field) => (
        <input {...field} required dir="ltr" {...input} className={inputStyle} />
      )}
    </FormField>
  );
}

type SubmitProps = { label: string; error: string; isPending: boolean };

function Submit({ label, error, isPending }: SubmitProps) {
  return (
    <>
      {error && (
        <p role="alert" className="font-medium text-error">
          {error}
        </p>
      )}
      <button
        type="submit"
        disabled={isPending}
        className="min-h-12 w-full rounded-md bg-action px-10 font-medium text-white transition-colors hover:bg-action-dark disabled:opacity-60 sm:w-auto"
      >
        {isPending ? "ثانية وحدة..." : label}
      </button>
    </>
  );
}

export default function AccountForms({ email }: { email: string }) {
  // Starting over clears the email steps
  const [round, setRound] = useState(0);

  return (
    <div className="mt-6 max-w-xl space-y-6">
      <section className={box}>
        <h2 className="text-xl font-bold">الإيميل</h2>
        <p className="mt-2 leading-7 text-muted">
          بتدخلي فيه، وعليه بيوصل كود الدخول. الحالي:{" "}
          <bdi className="font-medium text-ink">{email}</bdi>
        </p>
        <EmailSteps
          key={round}
          email={email}
          onRestart={() => setRound(round + 1)}
        />
      </section>
      <section className={box}>
        <h2 className="text-xl font-bold">كلمة السر</h2>
        <p className="mt-2 leading-7 text-muted">
          بعد ما تتغيّر، بتدخلي من جديد على كل أجهزتك.
        </p>
        <PasswordForm email={email} />
      </section>
    </div>
  );
}

function PasswordForm({ email }: { email: string }) {
  const [state, action, isPending] = useActionState(changePassword, {
    error: "",
  });

  return (
    <form action={action} className="mt-5 space-y-5">
      {/* Tells the browser whose password to save */}
      <input
        type="hidden"
        name="username"
        autoComplete="username"
        value={email}
        readOnly
      />
      <PasswordInput
        label="كلمة السر الحالية"
        name="current"
        autoComplete="current-password"
      />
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
      <Submit
        label="غيّري كلمة السر"
        error={state.error}
        isPending={isPending}
      />
    </form>
  );
}

type EmailStepsProps = {
  email: string;
  onRestart: () => void;
};

function EmailSteps({ email, onRestart }: EmailStepsProps) {
  const [state, action, isPending] = useActionState<EmailState, FormData>(
    changeEmail,
    { error: "" },
  );
  // Kept here, so a wrong password doesn't empty it
  const [newEmail, setNewEmail] = useState("");

  if (state.step) {
    return <EmailCode first={state} email={email} onRestart={onRestart} />;
  }

  return (
    <form action={action} className="mt-5 space-y-5">
      <Input
        label="الإيميل الجديد"
        type="email"
        name="email"
        autoComplete="off"
        value={newEmail}
        onChange={(event) => setNewEmail(event.target.value)}
      />
      <PasswordInput
        label="كلمة السر الحالية"
        name="current"
        autoComplete="current-password"
      />
      <Submit label="ابعتي الكود" error={state.error} isPending={isPending} />
    </form>
  );
}

type EmailCodeProps = EmailStepsProps & { first: EmailState };

function EmailCode({ first, email, onRestart }: EmailCodeProps) {
  const [state, action, isPending] = useActionState(confirmEmail, first);
  // The page already shows the new address by the time this is done
  const [oldEmail] = useState(email);

  if (state.isDone) {
    return (
      <p role="status" className="mt-5 font-medium text-success">
        تغيّر الإيميل. من هلأ بتدخلي فيه.
      </p>
    );
  }

  const isOld = state.step === "old";

  return (
    <>
      <p role="status" className="mt-5 leading-7">
        {isOld
          ? "باقي خطوة: اكتبي الكود اللي وصل على الإيميل القديم"
          : "اكتبي الكود اللي وصل على الإيميل الجديد"}{" "}
        <bdi className="font-medium">{isOld ? oldEmail : state.newEmail}</bdi>.
      </p>
      {/* A new form for each code, so the field starts empty */}
      <form key={state.step} action={action} className="mt-4 space-y-5">
        <input type="hidden" name="newEmail" value={state.newEmail} />
        <input type="hidden" name="step" value={state.step} />
        <Input
          label="الكود"
          type="text"
          name="code"
          autoFocus
          inputMode="numeric"
          autoComplete="one-time-code"
          maxLength={12}
        />
        <Submit label="أكّدي" error={state.error} isPending={isPending} />
      </form>
      <button
        type="button"
        onClick={onRestart}
        className="mt-3 min-h-11 underline underline-offset-4 hover:text-action"
      >
        ابدئي من جديد
      </button>
    </>
  );
}
