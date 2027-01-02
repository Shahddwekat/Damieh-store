import { Suspense } from "react";
import type { Metadata } from "next";
import LoginForm from "@/components/admin/LoginForm";
import Logo from "@/components/Logo";

export const metadata: Metadata = {
  title: "تسجيل الدخول إلى الإدارة | ضَمّة",
  robots: { index: false },
};

type LoginPageProps = {
  searchParams: Promise<{ changed?: string }>;
};

async function PasswordChanged({ searchParams }: LoginPageProps) {
  if (!(await searchParams).changed) return null;
  return (
    <p role="status" className="mt-4 text-center font-medium text-success">
      تغيّرت كلمة السر. ادخلي بالجديدة.
    </p>
  );
}

export default function LoginPage({ searchParams }: LoginPageProps) {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-12">
      <Logo className="mx-auto w-28 text-brand" />
      <h1 className="mt-6 text-center text-2xl font-bold">تسجيل الدخول إلى الإدارة</h1>
      <Suspense>
        <PasswordChanged searchParams={searchParams} />
      </Suspense>
      <LoginForm />
    </main>
  );
}
