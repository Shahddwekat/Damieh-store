import { Suspense } from "react";
import AdminLoading from "@/app/admin/(panel)/loading";
import AccountForms from "@/components/admin/AccountForms";
import Fresh from "@/components/admin/Fresh";
import { requireAdmin } from "@/lib/admin";

async function Account() {
  const supabase = await requireAdmin();
  const { data } = await supabase.auth.getUser();
  return (
    <Fresh>
      <AccountForms email={data.user?.email ?? ""} />
    </Fresh>
  );
}

export default function AccountPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">حسابي</h1>
      <Suspense fallback={<AdminLoading />}>
        <Account />
      </Suspense>
    </>
  );
}
