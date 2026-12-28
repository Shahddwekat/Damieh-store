"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import { Trash2 } from "lucide-react";
import { updateOrder } from "@/app/admin/(panel)/actions";
import SaveBar from "@/components/admin/SaveBar";
import { useSave } from "@/components/admin/useSave";
import FormField, { inputStyle } from "@/components/FormField";
import type { OrderDetails } from "@/lib/admin";
import type { AdminRegion, SellableProduct } from "@/lib/admin-store";
import { toNumber } from "@/lib/dashboard-schemas";
import { getDiscount, roundMoney } from "@/lib/money";

type OrderEditFormProps = {
  order: OrderDetails;
  regions: AdminRegion[];
  products: SellableProduct[];
};

type Line = {
  key: string;
  // Empty for a product that was added now
  id: number | null;
  // Empty when the option was deleted from the store after the order
  variantId: number | null;
  name: string;
  option: string;
  unitPrice: number;
  quantity: string;
};

const card = "rounded-lg border border-ink/10 bg-surface p-5 md:p-6";
const smallInput =
  "min-h-11 w-full min-w-0 rounded-md border border-ink/20 bg-surface px-3";

export default function OrderEditForm({
  order,
  regions,
  products,
}: OrderEditFormProps) {
  const saving = useSave();
  const { errors } = saving;

  const [details, setDetails] = useState({
    name: order.customer_name,
    phone: order.phone,
    alternativePhone: order.alternative_phone ?? "",
    regionName: order.region_name,
    city: order.city,
    address: order.address,
    landmark: order.landmark ?? "",
    notes: order.notes ?? "",
    deliveryFee: String(order.delivery_fee),
  });

  const [lines, setLines] = useState<Line[]>(() =>
    order.order_items.map((item) => ({
      key: String(item.id),
      id: item.id,
      variantId: item.variant_id,
      name: item.product_name,
      option: [item.color_name, item.size].filter(Boolean).join("، "),
      unitPrice: item.unit_price,
      quantity: String(item.quantity),
    })),
  );

  const region = regions.find((item) => item.name === details.regionName);
  // The order keeps its region, even if the store doesn't have it anymore
  const regionNames = [
    ...new Set([order.region_name, ...regions.map((item) => item.name)]),
  ];

  const subtotal = roundMoney(
    lines.reduce(
      (sum, line) => sum + line.unitPrice * (Number(line.quantity) || 0),
      0,
    ),
  );
  const discount =
    order.coupon_kind && order.coupon_value
      ? getDiscount(order.coupon_kind, order.coupon_value, subtotal)
      : 0;
  const total = roundMoney(subtotal + Number(details.deliveryFee) - discount);

  function updateDetails(changes: Partial<typeof details>) {
    setDetails((current) => ({ ...current, ...changes }));
  }

  // Connects one input to its value
  function bind(name: keyof typeof details) {
    return {
      value: details[name],
      onChange: (event: { target: { value: string } }) =>
        updateDetails({ [name]: event.target.value }),
      className: inputStyle,
    };
  }

  function changeRegion(regionName: string) {
    const fee = regions.find((item) => item.name === regionName)?.fee;
    updateDetails({
      regionName,
      ...(fee != null && { deliveryFee: String(fee) }),
    });
  }

  function changeCity(city: string) {
    const known = region?.delivery_cities.find((item) => item.name === city);
    const fee = known && (known.fee ?? region?.fee);
    updateDetails({ city, ...(fee != null && { deliveryFee: String(fee) }) });
  }

  function updateLine(key: string, changes: Partial<Line>) {
    setLines((current) =>
      current.map((line) => (line.key === key ? { ...line, ...changes } : line)),
    );
  }

  function addProduct(productId: number) {
    const product = products.find((item) => item.id === productId);
    const variant =
      product?.product_variants.find((item) => item.stock > 0) ??
      product?.product_variants[0];
    if (!product || !variant) return;

    setLines((current) => [
      ...current,
      {
        key: crypto.randomUUID(),
        id: null,
        variantId: variant.id,
        name: product.name,
        option: "",
        unitPrice: product.sale_price ?? product.price,
        quantity: "1",
      },
    ]);
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    saving.save(() =>
      updateOrder(order.id, {
        details: {
          ...details,
          deliveryFee: toNumber(details.deliveryFee) ?? NaN,
        },
        items: lines.map((line) => ({
          id: line.id,
          variantId: line.variantId,
          quantity: toNumber(line.quantity) ?? NaN,
        })),
      }),
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_320px]"
    >
      <div className="min-w-0 space-y-6">
        <section className={card}>
          <h2 className="text-xl font-bold">المنتجات</h2>
          <ul className="mt-2 divide-y divide-ink/10">
            {lines.map((line, index) => {
              const product = products.find((item) =>
                item.product_variants.some(
                  (variant) => variant.id === line.variantId,
                ),
              );
              const error = errors[`items.${index}.quantity`];

              return (
                <li key={line.key} className="py-4">
                  <div className="flex items-center justify-between gap-3">
                    <p className="font-medium">
                      {line.name}
                      <span className="font-normal text-muted">
                        {" · "}
                        {line.unitPrice} ₪
                      </span>
                    </p>
                    <button
                      type="button"
                      aria-label={`شيلي ${line.name} من الطلب`}
                      onClick={() =>
                        setLines((current) =>
                          current.filter((item) => item.key !== line.key),
                        )
                      }
                      className="flex size-11 shrink-0 items-center justify-center text-muted hover:text-action"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>

                  <div className="grid grid-cols-[1fr_96px] items-end gap-3">
                    {product && product.product_variants.length > 1 ? (
                      <label className="text-sm">
                        الخيار
                        <select
                          value={line.variantId ?? ""}
                          onChange={(event) =>
                            updateLine(line.key, {
                              variantId: Number(event.target.value),
                            })
                          }
                          className={smallInput}
                        >
                          {product.product_variants.map((variant) => (
                            <option key={variant.id} value={variant.id}>
                              {[variant.color_name, variant.size]
                                .filter(Boolean)
                                .join("، ")}
                              {!product.made_to_order &&
                                ` (بالمخزون ${variant.stock})`}
                            </option>
                          ))}
                        </select>
                      </label>
                    ) : (
                      <p className="pb-3 text-sm text-muted">
                        {line.variantId === null
                          ? `${line.option} (انحذف من المتجر، بتقدري بس تشيليه)`
                          : product &&
                            !product.made_to_order &&
                            `بالمخزون ${product.product_variants[0].stock}`}
                      </p>
                    )}
                    <label className="text-sm">
                      الكمية
                      <input
                        type="number"
                        min={1}
                        inputMode="numeric"
                        disabled={line.variantId === null}
                        value={line.quantity}
                        onChange={(event) =>
                          updateLine(line.key, { quantity: event.target.value })
                        }
                        className={`${smallInput} disabled:opacity-60`}
                      />
                    </label>
                  </div>
                  {error && (
                    <p className="mt-1 text-sm font-medium text-error">{error}</p>
                  )}
                </li>
              );
            })}
          </ul>
          {errors.items && (
            <p className="mb-3 text-sm font-medium text-error">{errors.items}</p>
          )}
          <select
            aria-label="ضيفي منتج على الطلب"
            value=""
            onChange={(event) => addProduct(Number(event.target.value))}
            className={inputStyle}
          >
            <option value="">+ ضيفي منتج على الطلب</option>
            {products
              .filter((product) => product.is_visible)
              .map((product) => (
                <option key={product.id} value={product.id}>
                  {product.name}
                </option>
              ))}
          </select>
        </section>

        <section className={`${card} space-y-5`}>
          <h2 className="text-xl font-bold">الزبونة والتوصيل</h2>
          <FormField label="الاسم" error={errors["details.name"]}>
            {(field) => <input {...field} {...bind("name")} />}
          </FormField>
          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="رقم الموبايل" error={errors["details.phone"]}>
              {(field) => (
                <input
                  {...field}
                  {...bind("phone")}
                  type="tel"
                  dir="ltr"
                  className={`${inputStyle} text-right`}
                />
              )}
            </FormField>
            <FormField
              label="رقم ثاني"
              optional
              error={errors["details.alternativePhone"]}
            >
              {(field) => (
                <input
                  {...field}
                  {...bind("alternativePhone")}
                  type="tel"
                  dir="ltr"
                  className={`${inputStyle} text-right`}
                />
              )}
            </FormField>
            <FormField label="المنطقة" error={errors["details.regionName"]}>
              {(field) => (
                <select
                  {...field}
                  value={details.regionName}
                  onChange={(event) => changeRegion(event.target.value)}
                  className={inputStyle}
                >
                  {regionNames.map((name) => (
                    <option key={name}>{name}</option>
                  ))}
                </select>
              )}
            </FormField>
            <FormField label="المدينة أو القرية" error={errors["details.city"]}>
              {(field) => (
                <>
                  <input
                    {...field}
                    list="cities"
                    value={details.city}
                    onChange={(event) => changeCity(event.target.value)}
                    className={inputStyle}
                  />
                  <datalist id="cities">
                    {region?.delivery_cities.map((city) => (
                      <option key={city.name} value={city.name} />
                    ))}
                  </datalist>
                </>
              )}
            </FormField>
          </div>
          <FormField label="العنوان" error={errors["details.address"]}>
            {(field) => <input {...field} {...bind("address")} />}
          </FormField>
          <FormField
            label="علامة قريبة"
            optional
            error={errors["details.landmark"]}
          >
            {(field) => <input {...field} {...bind("landmark")} />}
          </FormField>
          <FormField label="ملاحظات" optional error={errors["details.notes"]}>
            {(field) => <textarea {...field} {...bind("notes")} rows={3} />}
          </FormField>
        </section>
      </div>

      <aside className={`${card} lg:sticky lg:top-6`}>
        <FormField
          label="سعر التوصيل (₪)"
          error={errors["details.deliveryFee"]}
        >
          {(field) => (
            <input
              {...field}
              {...bind("deliveryFee")}
              type="number"
              min={0}
              step="any"
              inputMode="decimal"
            />
          )}
        </FormField>
        <dl className="mt-6 space-y-3">
          <div className="flex justify-between">
            <dt>المنتجات</dt>
            <dd>{subtotal} ₪</dd>
          </div>
          {discount > 0 && (
            <div className="flex justify-between">
              <dt>الخصم</dt>
              <dd>
                <bdi dir="ltr">-{discount}</bdi> ₪
              </dd>
            </div>
          )}
          <div className="flex justify-between border-t border-ink/10 pt-3 text-xl font-bold">
            <dt>المجموع الجديد</dt>
            <dd>{total} ₪</dd>
          </div>
        </dl>
        <SaveBar saving={saving} label="احفظي التعديل" />
        <Link
          href={`/admin/orders/${order.id}`}
          className="mt-2 flex min-h-11 items-center justify-center text-muted hover:text-ink"
        >
          رجوع بدون حفظ
        </Link>
      </aside>
    </form>
  );
}
