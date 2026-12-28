import { Suspense } from "react";
import AdminLoading from "@/app/admin/(panel)/loading";
import CouponButtons from "@/components/admin/CouponButtons";
import CouponForm from "@/components/admin/CouponForm";
import Fresh from "@/components/admin/Fresh";
import { getAdminCoupons, type AdminCoupon } from "@/lib/admin-store";

// Why a coupon doesn't work now, or nothing when it works
function getProblem(coupon: AdminCoupon) {
  // This gives the date as 2026-12-31, the same way the database writes it
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Hebron",
  }).format(new Date());

  if (!coupon.is_active) return "موقّف";
  if (coupon.ends_on && coupon.ends_on < today) return "خلص تاريخه";
  if (coupon.max_uses && coupon.used >= coupon.max_uses) return "خلصت مراته";
}

async function CouponsList() {
  const coupons = await getAdminCoupons();

  if (coupons.length === 0) {
    return <p className="py-16 text-center text-muted">لسا ما في كوبونات.</p>;
  }

  return (
    <ul className="mt-6 divide-y divide-ink/10 rounded-lg border border-ink/10 bg-surface">
      {coupons.map((coupon) => {
        const problem = getProblem(coupon);
        const details = [
          `انستعمل ${coupon.used}${coupon.max_uses ? ` من ${coupon.max_uses}` : ""}`,
          coupon.min_subtotal > 0 && `للطلبات من ${coupon.min_subtotal} ₪`,
          coupon.ends_on && `لآخر يوم ${coupon.ends_on.split("-").reverse().join("/")}`,
        ].filter(Boolean);

        return (
          <li
            key={coupon.id}
            className="flex flex-wrap items-center justify-between gap-x-6 gap-y-1 px-4 py-4 md:px-6"
          >
            <div>
              <p className="font-bold">
                <bdi dir="ltr">{coupon.code}</bdi>
                {" · خصم "}
                {coupon.value}
                {coupon.kind === "percent" ? "%" : " ₪"}
              </p>
              <p className="mt-1 text-sm text-muted">{details.join("، ")}</p>
              <p
                className={`mt-1 text-sm font-medium ${problem ? "text-muted" : "text-success"}`}
              >
                {problem ?? "شغّال"}
              </p>
            </div>
            <CouponButtons
              id={coupon.id}
              code={coupon.code}
              isActive={coupon.is_active}
            />
          </li>
        );
      })}
    </ul>
  );
}

export default function CouponsPage() {
  return (
    <>
      <h1 className="text-3xl font-bold">الكوبونات</h1>
      <Fresh>
        <CouponForm />
      </Fresh>
      <Suspense fallback={<AdminLoading />}>
        <CouponsList />
      </Suspense>
    </>
  );
}
