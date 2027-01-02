"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { placeOrder } from "@/app/(store)/checkout/actions";
import CouponField from "@/components/CouponField";
import FormField, { inputStyle } from "@/components/FormField";
import { useCart } from "@/context/CartContext";
import { checkoutSchema, type CheckoutInput } from "@/lib/checkout-schema";
import { getDiscount, roundMoney } from "@/lib/money";
import type { StorePage } from "@/lib/store-pages";
import type { Coupon, DeliveryRegion } from "@/lib/types";

type CheckoutFormProps = {
  regions: DeliveryRegion[];
  hasCoupons: boolean;
  // The pages a customer agrees to when she orders
  terms: StorePage[];
};

const emptyForm: CheckoutInput = {
  name: "",
  phone: "",
  alternativePhone: "",
  regionId: "",
  city: "",
  address: "",
  landmark: "",
  notes: "",
};

export default function CheckoutForm({
  regions,
  hasCoupons,
  terms,
}: CheckoutFormProps) {
  const router = useRouter();
  const { products, items, subtotal, isReady, clearCart } = useCart();
  const [serverError, setServerError] = useState("");
  const [coupon, setCoupon] = useState<Coupon | null>(null);
  const [isPlaced, setIsPlaced] = useState(false);

  // One number per order, so sending it twice never makes two orders
  const requestId = useRef("");

  const {
    register,
    handleSubmit,
    control,
    setValue,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(checkoutSchema),
    defaultValues: emptyForm,
  });

  // Next.js keeps this page in memory, so it is prepared for the next order
  useEffect(() => () => setIsPlaced(false), []);

  const regionId = useWatch({ control, name: "regionId" });
  const cityName = useWatch({ control, name: "city" });
  const region = regions.find((item) => String(item.id) === regionId);
  const city = region?.cities.find((item) => item.name === cityName);
  const deliveryFee = city?.fee ?? region?.fee;
  // The cart can get smaller after the code was added
  const usedCoupon = coupon && subtotal >= coupon.minSubtotal ? coupon : null;
  const discount = usedCoupon
    ? getDiscount(usedCoupon.kind, usedCoupon.value, subtotal)
    : 0;
  const total = roundMoney(subtotal + (deliveryFee ?? 0) - discount);

  async function sendOrder(customer: CheckoutInput) {
    setServerError("");
    requestId.current ||= crypto.randomUUID();

    try {
      const result = await placeOrder({
        requestId: requestId.current,
        customer,
        items,
        coupon: usedCoupon?.code,
        expectedTotal: total,
      });

      if ("error" in result) {
        setServerError(result.error);
        if (result.isCouponProblem) setCoupon(null);
        return;
      }

      requestId.current = "";
      setIsPlaced(true);
      clearCart();
      setCoupon(null);
      reset(emptyForm);
      router.push(`/order/${result.orderId}`);
    } catch {
      setServerError("في مشكلة بالاتصال. تأكدي من الإنترنت وجربي مرة ثانية.");
    }
  }

  if (!isReady || isPlaced) {
    return (
      <p role="status" className="py-24 text-center text-muted">
        {isPlaced ? "وصلنا طلبك، ثانية وحدة..." : "جاري التحميل..."}
      </p>
    );
  }

  if (items.length === 0) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-3xl font-bold">سلّتك فاضية</h1>
        {serverError ? (
          <p role="alert" className="mt-3 font-medium text-error">
            المنتج اللي كان بسلتك خلصت كميته للأسف.
          </p>
        ) : (
          <p className="mt-3 text-muted">ضيفي منتج على السلة لتكمّلي الطلب.</p>
        )}
        <Link
          href="/shop"
          className="mt-8 inline-block rounded-md bg-action px-8 py-3 font-medium text-white transition-colors hover:bg-action-dark"
        >
          شوفي المنتجات
        </Link>
      </div>
    );
  }

  if (regions.length === 0) {
    return (
      <div className="py-24 text-center">
        <h1 className="text-3xl font-bold">التوصيل مش متاح حالياً</h1>
        <p className="mt-3 text-muted">جربي كمان مرة قريباً، وسلّتك بتضل محفوظة.</p>
      </div>
    );
  }

  return (
    <>
      <h1 className="text-3xl font-bold md:text-4xl">إتمام الطلب</h1>

      <form
        noValidate
        onSubmit={(event) => handleSubmit(sendOrder)(event)}
        className="mt-8 grid items-start gap-10 lg:grid-cols-[1fr_340px]"
      >
        <div className="space-y-6">
          <FormField label="الاسم الكامل" error={errors.name?.message}>
            {(field) => (
              <input {...register("name")} {...field} autoComplete="name" className={inputStyle} />
            )}
          </FormField>

          <div className="grid gap-6 sm:grid-cols-2">
            <FormField label="رقم الموبايل" error={errors.phone?.message}>
              {(field) => (
                <input
                  {...register("phone")}
                  {...field}
                  type="tel"
                  dir="ltr"
                  autoComplete="tel"
                  placeholder="0599123456"
                  className={`${inputStyle} text-right`}
                />
              )}
            </FormField>

            <FormField label="رقم ثاني" optional error={errors.alternativePhone?.message}>
              {(field) => (
                <input
                  {...register("alternativePhone")}
                  {...field}
                  type="tel"
                  dir="ltr"
                  className={`${inputStyle} text-right`}
                />
              )}
            </FormField>
          </div>

          <div className="grid gap-6 sm:grid-cols-2">
            <FormField label="منطقة التوصيل" error={errors.regionId?.message}>
              {(field) => (
                <select
                  {...register("regionId", { onChange: () => setValue("city", "") })}
                  {...field}
                  className={inputStyle}
                >
                  <option value="">اختاري المنطقة</option>
                  {regions.map((item) => (
                    <option key={item.id} value={item.id}>
                      {item.name}
                    </option>
                  ))}
                </select>
              )}
            </FormField>

            {/* A list when the store has set its cities, otherwise free text */}
            <FormField label="المدينة أو القرية" error={errors.city?.message}>
              {(field) =>
                region && region.cities.length > 0 ? (
                  <select {...register("city")} {...field} className={inputStyle}>
                    <option value="">اختاري المدينة</option>
                    {region.cities.map((item) => (
                      <option key={item.name} value={item.name}>
                        {item.name}
                      </option>
                    ))}
                  </select>
                ) : (
                  <input
                    {...register("city")}
                    {...field}
                    autoComplete="address-level2"
                    className={inputStyle}
                  />
                )
              }
            </FormField>
          </div>

          <FormField label="العنوان بالتفصيل" error={errors.address?.message}>
            {(field) => (
              <input
                {...register("address")}
                {...field}
                autoComplete="street-address"
                placeholder="الحي، الشارع، العمارة"
                className={inputStyle}
              />
            )}
          </FormField>

          <FormField label="علامة قريبة" optional error={errors.landmark?.message}>
            {(field) => (
              <input {...register("landmark")} {...field} className={inputStyle} />
            )}
          </FormField>

          <FormField label="ملاحظات" optional error={errors.notes?.message}>
            {(field) => (
              <textarea {...register("notes")} {...field} rows={3} className={inputStyle} />
            )}
          </FormField>
        </div>

        <aside className="rounded-lg border border-ink/15 bg-white/40 p-6 lg:sticky lg:top-28">
          <h2 className="text-2xl font-bold">ملخّص الطلب</h2>

          <ul className="mt-6 space-y-4">
            {items.map((item) => {
              const product = products.find((entry) => entry.slug === item.slug);
              if (!product) return null;

              return (
                <li
                  key={JSON.stringify([item.slug, item.color, item.size])}
                  className="flex justify-between gap-4"
                >
                  <div>
                    <p className="font-medium">{product.name}</p>
                    <p className="text-sm text-muted">
                      {[item.color, item.size, `الكمية ${item.quantity}`]
                        .filter(Boolean)
                        .join("، ")}
                    </p>
                  </div>
                  <span className="shrink-0">{roundMoney(product.price * item.quantity)} ₪</span>
                </li>
              );
            })}
          </ul>

          {hasCoupons && (
            <CouponField
              coupon={coupon}
              subtotal={subtotal}
              onChange={setCoupon}
            />
          )}

          <dl className="mt-6 space-y-3 border-t border-ink/15 pt-6">
            <div className="flex justify-between">
              <dt>المجموع الفرعي</dt>
              <dd>{subtotal} ₪</dd>
            </div>
            <div className="flex justify-between gap-3">
              <dt>التوصيل</dt>
              <dd className={deliveryFee === undefined ? "text-sm text-muted" : ""}>
                {deliveryFee === undefined ? "اختاري المنطقة" : `${deliveryFee} ₪`}
              </dd>
            </div>
            {usedCoupon && (
              <div className="flex justify-between gap-3">
                <dt>
                  الخصم (<bdi dir="ltr">{usedCoupon.code}</bdi>)
                </dt>
                <dd>
                  <bdi dir="ltr">-{discount}</bdi> ₪
                </dd>
              </div>
            )}
            {region?.estimatedTime && (
              <div className="flex justify-between gap-3">
                <dt>مدة التوصيل</dt>
                <dd>{region.estimatedTime}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-ink/15 pt-3 text-xl font-bold">
              <dt>المجموع</dt>
              <dd>{total} ₪</dd>
            </div>
          </dl>

          {serverError && (
            <p role="alert" className="mt-4 font-medium text-error">
              {serverError}
            </p>
          )}

          {terms.length > 0 && (
            <p className="mt-6 text-sm leading-6 text-muted">
              لما تأكدي الطلب، بتوافقي على{" "}
              {terms.map((page, index) => (
                <Fragment key={page.slug}>
                  {index > 0 && " و"}
                  <Link
                    href={`/info/${page.slug}`}
                    target="_blank"
                    className="underline underline-offset-4 hover:text-action"
                  >
                    {page.title}
                  </Link>
                </Fragment>
              ))}
              .
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-6 min-h-12 w-full rounded-md bg-action font-medium text-white transition-colors hover:bg-action-dark disabled:opacity-60"
          >
            {isSubmitting ? "عم نبعت طلبك..." : "أكّدي الطلب"}
          </button>
          <p className="mt-4 text-center text-sm text-muted">الدفع عند الاستلام</p>
        </aside>
      </form>
    </>
  );
}
