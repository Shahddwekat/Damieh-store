"use client";

import { useActionState } from "react";
import { login } from "@/app/admin/actions";
import { inputStyle } from "@/components/FormField";

export default function LoginForm() {
  const [state, action, isPending] = useActionState(login, { error: "" });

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
      <label className="block font-medium">
        كلمة السر
        <input
          type="password"
          name="password"
          required
          dir="ltr"
          autoComplete="current-password"
          className={inputStyle}
        />
      </label>

      {state.error && (
        <p role="alert" className="font-medium text-error">
          {state.error}
        </p>
      )}

      <button
        type="submit"
        disabled={isPending}
        className="min-h-12 w-full rounded-md bg-action font-medium text-white transition-colors hover:bg-action-dark disabled:opacity-60"
      >
        {isPending ? "ثانية وحدة..." : "دخول"}
      </button>
    </form>
  );
}
