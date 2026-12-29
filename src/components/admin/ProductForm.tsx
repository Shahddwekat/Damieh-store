"use client";

import { useEffect, useState, useTransition, type FormEvent } from "react";
import Link from "next/link";
import { saveProduct } from "@/app/admin/(panel)/products/actions";
import ImageUploader from "@/components/admin/ImageUploader";
import ProductOptionsEditor, {
  cellKey,
  emptyCell,
  type ColorRow,
  type Options,
  type SizeRow,
} from "@/components/admin/ProductOptionsEditor";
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

// Turns the saved options into the colors, sizes and table of the form
function readOptions(product?: AdminProduct): Options {
  const colors = new Map<string, ColorRow>();
  const sizes = new Map<string, SizeRow>();
  const stock: Options["stock"] = {};

  for (const variant of product?.product_variants ?? []) {
    const { color_name: color, size } = variant;
    if (color && !colors.has(color)) {
      colors.set(color, {
        key: `color-${variant.id}`,
        name: color,
        hex: variant.color_hex ?? "#6b3e2e",
      });
    }
    if (size && !sizes.has(size)) {
      sizes.set(size, { key: `size-${variant.id}`, name: size });
    }
    const key = cellKey(
      colors.get(color ?? "")?.key,
      sizes.get(size ?? "")?.key,
    );
    stock[key] = {
      id: variant.id,
      stock: String(variant.stock),
      originalStock: variant.stock,
    };
  }

  return {
    type: product?.option_type ?? "size",
    colors: [...colors.values()],
    sizes: [...sizes.values()],
    stock,
  };
}

const card = "rounded-lg border border-ink/10 bg-surface p-5 md:p-6";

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
  const [options, setOptions] = useState(() => readOptions(product));
  const [hasOptions, setHasOptions] = useState(
    options.colors.length > 0 || options.sizes.length > 0,
  );
  // The stock of a product without options sits in the cell without a name
  const simpleCell = options.stock[cellKey()] ?? emptyCell;

  const [errors, setErrors] = useState<ProductErrors>({});
  const [message, setMessage] = useState("");
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, startSaving] = useTransition();

  function getVariants(): ProductInput["variants"] {
    if (!hasOptions) {
      return [
        {
          ...simpleCell,
          color: null,
          hex: null,
          size: null,
          stock: simpleCell.stock === "" ? NaN : Number(simpleCell.stock),
        },
      ];
    }

    // Lines without a name are skipped
    const colors = options.colors.filter((item) => item.name.trim());
    const sizes = options.sizes.filter((item) => item.name.trim());
    if (colors.length === 0 && sizes.length === 0) return [];

    return (colors.length > 0 ? colors : [undefined]).flatMap((color) =>
      (sizes.length > 0 ? sizes : [undefined]).map((size) => {
        const cell = options.stock[cellKey(color?.key, size?.key)] ?? emptyCell;
        return {
          id: cell.id,
          color: color?.name.trim() ?? null,
          hex: color?.hex ?? null,
          size: size?.name.trim() ?? null,
          stock: Number(cell.stock),
          originalStock: cell.originalStock,
        };
      }),
    );
  }

  function getInput(): ProductInput {
    return {
      name,
      description,
      material,
      price: price === "" ? NaN : Number(price),
      salePrice: salePrice === "" ? null : Number(salePrice),
      madeToOrder,
      isVisible,
      optionType: options.type,
      categoryIds,
      images,
      variants: getVariants(),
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
            المنتج إله ألوان أو مقاسات أو أنواع موبايل
          </label>
          {madeToOrder && (
            <p className="mt-1 text-sm text-muted">
              للشغل بالطلب، الكمية هي أكثر عدد بتقدر الزبونة تطلبه بالمرة.
            </p>
          )}

          {hasOptions ? (
            <ProductOptionsEditor options={options} onChange={setOptions} />
          ) : (
            <label className="mt-3 block max-w-40">
              الكمية الموجودة
              <input
                type="number"
                min={0}
                inputMode="numeric"
                value={simpleCell.stock}
                onChange={(event) =>
                  setOptions((current) => ({
                    ...current,
                    stock: {
                      ...current.stock,
                      [cellKey()]: { ...simpleCell, stock: event.target.value },
                    },
                  }))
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
