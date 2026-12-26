import type { Metadata } from "next";
import LoginForm from "@/components/admin/LoginForm";
import Logo from "@/components/Logo";

export const metadata: Metadata = {
  title: "دخول الإدارة | ضَمّة",
  robots: { index: false },
};

export default function LoginPage() {
  return (
    <main className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center px-4 py-12">
      <Logo className="mx-auto w-28 text-brand" />
      <h1 className="mt-6 text-center text-2xl font-bold">لوحة التحكم</h1>
      <LoginForm />
    </main>
  );
}
