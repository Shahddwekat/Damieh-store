"use client";

import { useEffect, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { Plus, Trash2 } from "lucide-react";
import { saveProduct } from "@/app/admin/(panel)/products/actions";
import ImageUploader from "@/components/admin/ImageUploader";
import FormField, { inputStyle } from "@/components/FormField";
import type { AdminCategory, AdminProduct } from "@/lib/admin-products";
import {
  getProductErrors,
  productSchema,
  type ProductErrors,
  type ProductInput,
} from "@/lib/product-schema";

type ProductFormProps = {
  product?: AdminProduct;
  categories: AdminCategory[];
};

// While typing, numbers are kept as text, so a field can be empty
type OptionRow = {
  key: string;
  id: number | null;
  color: string;
  hex: string;
  size: string;
  stock: string;
  originalStock: number;
};

function newRow(color = "", hex = "#6b3e2e"): OptionRow {
  return {
    key: crypto.randomUUID(),
    id: null,
    color,
    hex,
    size: "",
    stock: "",
    originalStock: 0,
  };
}

const card = "rounded-lg border border-ink/10 bg-surface p-5 md:p-6";
const smallInput =
  "min-h-11 w-full min-w-0 rounded-md border border-ink/20 bg-surface px-3";

// Next.js keeps a page in memory after leaving it. The new key gives an empty
// form next time, instead of old changes that were never saved.
export default function ProductForm(props: ProductFormProps) {
  const [visit, setVisit] = useState(0);
  useEffect(() => () => setVisit((current) => current + 1), []);
  return <Form key={visit} {...props} />;
}

function Form({ product, categories }: ProductFormProps) {
  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [material, setMaterial] = useState(product?.material ?? "");
  const [price, setPrice] = useState(product ? String(product.price) : "");
  const [salePrice, setSalePrice] = useState(
    product?.sale_price ? String(product.sale_price) : "",
  );
  const [madeToOrder, setMadeToOrder] = useState(product?.made_to_order ?? false);
  const [isVisible, setIsVisible] = useState(product?.is_visible ?? true);
  const [categoryIds, setCategoryIds] = useState(
    product?.product_categories.map((link) => link.category_id) ?? [],
  );
  const [images, setImages] = useState(
    product?.product_images.map((image) => image.path) ?? [],
  );
  const [rows, setRows] = useState<OptionRow[]>(
    () =>
      product?.product_variants.map((variant) => ({
        key: String(variant.id),
        id: variant.id,
        color: variant.color_name ?? "",
        hex: variant.color_hex ?? "#6b3e2e",
        size: variant.size ?? "",
        stock: String(variant.stock),
        originalStock: variant.stock,
      })) ?? [newRow()],
  );
  const [hasOptions, setHasOptions] = useState(
    rows.some((row) => row.color || row.size),
  );

  const [errors, setErrors] = useState<ProductErrors>({});
  const [message, setMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, startSaving] = useTransition();

  function updateRow(key: string, changes: Partial<OptionRow>) {
    setRows((current) =>
      current.map((row) => (row.key === key ? { ...row, ...changes } : row)),
    );
  }

  function getInput(): ProductInput {
    // Without options, the first row only carries the stock
    const usedRows = hasOptions ? rows : rows.slice(0, 1);
    // The same color name always gets the same color
    const hexByName = new Map<string, string>();
    for (const row of usedRows) {
      const color = row.color.trim();
      if (!hexByName.has(color)) hexByName.set(color, row.hex);
    }

    return {
      name,
      description,
      material,
      price: price === "" ? NaN : Number(price),
      salePrice: salePrice === "" ? null : Number(salePrice),
      madeToOrder,
      isVisible,
      categoryIds,
      images,
      variants: usedRows.map((row) => {
        const color = hasOptions ? row.color.trim() : "";
        return {
          id: row.id,
          color: color || null,
          hex: color ? (hexByName.get(color) ?? null) : null,
          size: (hasOptions && row.size.trim()) || null,
          stock: row.stock === "" ? NaN : Number(row.stock),
          originalStock: row.originalStock,
        };
      }),
    };
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    const input = getInput();
    const result = productSchema.safeParse(input);

    if (!result.success) {
      setErrors(getProductErrors(result.error));
      setMessage("في معلومات بدها تعديل، شوفي الملاحظات الحمرا.");
      return;
    }

    setErrors({});
    setMessage("");
    startSaving(async () => {
      try {
        const saved = await saveProduct(product?.id ?? null, input);
        // A saved product opens the list, so an answer means a problem
        if (saved) {
          setErrors(saved.errors ?? {});
          setMessage(saved.message);
        }
      } catch {
        setMessage("في مشكلة بالاتصال. جربي كمان مرة.");
      }
    });
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="mt-6 grid items-start gap-6 lg:grid-cols-[1fr_300px]"
    >
      <div className="min-w-0 space-y-6">
        <section className={card}>
          <h2 className="text-xl font-bold">الصور</h2>
          <p className="mb-4 mt-1 text-sm text-muted">
            أول صورة هي اللي بتظهر بالمتجر. الصور الكبيرة بنصغّرها لحالنا.
          </p>
          <ImageUploader
            images={images}
            onChange={setImages}
            onBusyChange={setIsUploading}
          />
          {errors.images && (
            <p className="mt-2 text-sm font-medium text-error">{errors.images}</p>
          )}
        </section>

        <section className={`${card} space-y-5`}>
          <FormField label="اسم المنتج" error={errors.name}>
            {(field) => (
              <input
                {...field}
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={inputStyle}
              />
            )}
          </FormField>

          <FormField label="الوصف" optional error={errors.description}>
            {(field) => (
              <textarea
                {...field}
                rows={4}
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                className={inputStyle}
              />
            )}
          </FormField>

          <FormField label="المادة" optional error={errors.material}>
            {(field) => (
              <input
                {...field}
                value={material}
                onChange={(event) => setMaterial(event.target.value)}
                className={inputStyle}
              />
            )}
          </FormField>

          <div className="grid gap-5 sm:grid-cols-2">
            <FormField label="السعر (₪)" error={errors.price}>
              {(field) => (
                <input
                  {...field}
                  type="number"
                  min={0}
                  step="any"
                  inputMode="decimal"
                  value={price}
                  onChange={(event) => setPrice(event.target.value)}
                  className={inputStyle}
                />
              )}
            </FormField>
            <FormField label="سعر الخصم (₪)" optional error={errors.salePrice}>
              {(field) => (
                <input
                  {...field}
                  type="number"
                  min={0}
                  step="any"
                  inputMode="decimal"
                  value={salePrice}
                  onChange={(event) => setSalePrice(event.target.value)}
                  className={inputStyle}
                />
              )}
            </FormField>
          </div>
        </section>

        <section className={card}>
          <h2 className="text-xl font-bold">الكمية والخيارات</h2>
          <label className="mt-3 flex min-h-11 items-center gap-3">
            <input
              type="checkbox"
              checked={hasOptions}
              onChange={(event) => setHasOptions(event.target.checked)}
              className="size-5 accent-action"
            />
            المنتج إله ألوان أو مقاسات
          </label>
          {madeToOrder && (
            <p className="mt-1 text-sm text-muted">
              للشغل بالطلب، الكمية هي أكثر عدد بتقدر الزبونة تطلبه بالمرة.
            </p>
          )}

          {hasOptions ? (
            <>
              <ul className="mt-3 space-y-3">
                {rows.map((row, index) => (
                  <li
                    key={row.key}
                    className="grid grid-cols-[1fr_1fr_44px] items-end gap-2 rounded-md border border-ink/10 p-3 sm:grid-cols-[2fr_44px_1fr_1fr_44px]"
                  >
                    <label className="col-span-2 text-sm sm:col-span-1">
                      اللون
                      <input
                        value={row.color}
                        placeholder="مثلاً: ذهبي"
                        onChange={(event) =>
                          updateRow(row.key, { color: event.target.value })
                        }
                        className={smallInput}
                      />
                    </label>
                    <input
                      type="color"
                      aria-label={`درجة اللون، سطر ${index + 1}`}
                      value={row.hex}
                      onChange={(event) => {
                        const hex = event.target.value;
                        const color = row.color.trim();
                        // Rows with the same color name change together
                        setRows((current) =>
                          current.map((item) =>
                            item.key === row.key ||
                            (color && item.color.trim() === color)
                              ? { ...item, hex }
                              : item,
                          ),
                        );
                      }}
                      className="h-11 w-11 cursor-pointer rounded-md border border-ink/20 bg-surface p-1"
                    />
                    <label className="text-sm">
                      المقاس
                      <input
                        value={row.size}
                        onChange={(event) =>
                          updateRow(row.key, { size: event.target.value })
                        }
                        className={smallInput}
                      />
                    </label>
                    <button
                      type="button"
                      aria-label={`حذف سطر ${index + 1}`}
                      disabled={rows.length === 1}
                      onClick={() =>
                        setRows((current) =>
                          current.filter((item) => item.key !== row.key),
                        )
                      }
                      className="flex size-11 items-center justify-center order-last text-muted hover:text-action disabled:opacity-30"
                    >
                      <Trash2 size={18} />
                    </button>
                    <label className="text-sm">
                      الكمية
                      <input
                        type="number"
                        min={0}
                        inputMode="numeric"
                        value={row.stock}
                        onChange={(event) =>
                          updateRow(row.key, { stock: event.target.value })
                        }
                        className={smallInput}
                      />
                    </label>
                  </li>
                ))}
              </ul>
              <button
                type="button"
                onClick={() =>
                  setRows((current) => {
                    const last = current[current.length - 1];
                    return [...current, newRow(last?.color, last?.hex)];
                  })
                }
                className="mt-3 flex min-h-11 items-center gap-2 font-medium text-action hover:text-action-dark"
              >
                <Plus size={18} />
                ضيفي خيار
              </button>
            </>
          ) : (
            <label className="mt-3 block max-w-40">
              الكمية الموجودة
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={rows[0]?.stock ?? ""}
                onChange={(event) =>
                  updateRow(rows[0].key, { stock: event.target.value })
                }
                className={inputStyle}
              />
            </label>
          )}
          {errors.variants && (
            <p className="mt-2 text-sm font-medium text-error">
              {errors.variants}
            </p>
          )}
        </section>
      </div>

      <aside className={`${card} space-y-6 lg:sticky lg:top-6`}>
        <fieldset>
          <legend className="text-xl font-bold">الأقسام</legend>
          {categories.map((category) => (
            <label key={category.id} className="flex min-h-11 items-center gap-3">
              <input
                type="checkbox"
                checked={categoryIds.includes(category.id)}
                onChange={(event) =>
                  setCategoryIds((current) =>
                    event.target.checked
                      ? [...current, category.id]
                      : current.filter((id) => id !== category.id),
                  )
                }
                className="size-5 accent-action"
              />
              {category.name}
            </label>
          ))}
          {errors.categoryIds && (
            <p className="mt-1 text-sm font-medium text-error">
              {errors.categoryIds}
            </p>
          )}
        </fieldset>

        <div className="border-t border-ink/10 pt-4">
          <label className="flex min-h-11 items-center gap-3">
            <input
              type="checkbox"
              checked={isVisible}
              onChange={(event) => setIsVisible(event.target.checked)}
              className="size-5 accent-action"
            />
            ظاهر بالمتجر
          </label>
          <label className="flex min-h-11 items-center gap-3">
            <input
              type="checkbox"
              checked={madeToOrder}
              onChange={(event) => setMadeToOrder(event.target.checked)}
              className="size-5 accent-action"
            />
            شغل إيد بالطلب
          </label>
        </div>

        {message && (
          <p role="alert" className="font-medium text-error">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={isSaving || isUploading}
          className="min-h-12 w-full rounded-md bg-action font-medium text-white transition-colors hover:bg-action-dark disabled:opacity-60"
        >
          {isUploading
            ? "عم نرفع الصور..."
            : isSaving
              ? "عم نحفظ..."
              : "احفظي المنتج"}
        </button>
        <Link
          href="/admin/products"
          className="flex min-h-11 items-center justify-center text-muted hover:text-ink"
        >
          رجوع بدون حفظ
        </Link>
      </aside>
    </form>
  );
}
