import { Suspense } from "react";
import Link from "next/link";
import AdminLoading from "@/app/admin/(panel)/loading";
import Fresh from "@/components/admin/Fresh";
import SettingsForm from "@/components/admin/SettingsForm";
import { getAdminSettings } from "@/lib/admin-store";

async function Settings() {
  const settings = await getAdminSettings();
  return (
    <Fresh>
      <SettingsForm settings={settings} />
    </Fresh>
  );
}

export default function SettingsPage() {
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
        <h1 className="text-3xl font-bold">إعدادات المتجر</h1>
        <Link
          href="/admin/account"
          className="flex min-h-11 items-center underline underline-offset-4 hover:text-action"
        >
          حسابي: الإيميل وكلمة السر
        </Link>
      </div>
      <Suspense fallback={<AdminLoading />}>
        <Settings />
      </Suspense>
    </>
  );
}
