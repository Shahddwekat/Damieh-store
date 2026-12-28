import { Suspense } from "react";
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
      <h1 className="text-3xl font-bold">إعدادات المتجر</h1>
      <Suspense fallback={<AdminLoading />}>
        <Settings />
      </Suspense>
    </>
  );
}
