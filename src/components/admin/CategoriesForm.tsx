"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { saveCategories } from "@/app/admin/(panel)/actions";
import MoveButtons, { moveItem } from "@/components/admin/MoveButtons";
import SaveBar from "@/components/admin/SaveBar";
import { useSave, type Saving } from "@/components/admin/useSave";
import type { AdminCategoryDetails } from "@/lib/admin-store";

type CategoryRow = {
  key: string;
  id: number | null;
  name: string;
  isVisible: boolean;
  products: number;
};

type CategoriesFormProps = {
  categories: AdminCategoryDetails[];
};

// After saving, the new key loads the rows again as the database has them
export default function CategoriesForm({ categories }: CategoriesFormProps) {
  const saving = useSave();
  return (
    <Form
      key={JSON.stringify(categories)}
      categories={categories}
      saving={saving}
    />
  );
}

function Form({ categories, saving }: CategoriesFormProps & { saving: Saving }) {
  const [rows, setRows] = useState<CategoryRow[]>(() =>
    categories.map((category) => ({
      key: String(category.id),
      id: category.id,
      name: category.name,
      isVisible: category.is_visible,
      products: category.product_categories.length,
    })),
  );

  function changeRows(change: (current: CategoryRow[]) => CategoryRow[]) {
    saving.clearSaved();
    setRows(change);
  }

  function updateRow(key: string, changes: Partial<CategoryRow>) {
    changeRows((current) =>
      current.map((row) => (row.key === key ? { ...row, ...changes } : row)),
    );
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    saving.save(() =>
      saveCategories({
        categories: rows.map(({ id, name, isVisible }) => ({
          id,
          name,
          isVisible,
        })),
      }),
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-6">
      <ul className="divide-y divide-ink/10 rounded-lg border border-ink/10 bg-surface">
        {rows.map((row, index) => {
          const error = saving.errors[`categories.${index}.name`];
          const label = row.name || "القسم الجديد";

          return (
            <li key={row.key} className="px-4 py-4 md:px-6">
              <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                <input
                  aria-label="اسم القسم"
                  aria-invalid={Boolean(error)}
                  placeholder="اسم القسم"
                  value={row.name}
                  onChange={(event) =>
                    updateRow(row.key, { name: event.target.value })
                  }
                  className="min-h-11 w-full min-w-0 rounded-md border border-ink/20 bg-surface px-3 aria-invalid:border-error sm:w-auto sm:flex-1"
                />
                <label className="flex min-h-11 items-center gap-3">
                  <input
                    type="checkbox"
                    checked={row.isVisible}
                    onChange={(event) =>
                      updateRow(row.key, { isVisible: event.target.checked })
                    }
                    className="size-5 accent-action"
                  />
                  ظاهر
                </label>
                <span className="text-sm text-muted">
                  عدد المنتجات: {row.products}
                </span>
                <div className="ms-auto flex">
                  <MoveButtons
                    name={label}
                    index={index}
                    count={rows.length}
                    onMove={(from, to) =>
                      changeRows((current) => moveItem(current, from, to))
                    }
                  />
                  <button
                    type="button"
                    aria-label={`حذف ${label}`}
                    title={row.products > 0 ? "فيه منتجات، اخفيه بدل ما تحذفيه" : undefined}
                    disabled={row.products > 0}
                    onClick={() =>
                      changeRows((current) =>
                        current.filter((item) => item.key !== row.key),
                      )
                    }
                    className="flex size-11 items-center justify-center text-muted hover:text-action disabled:opacity-30"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
              {error && (
                <p className="mt-1 text-sm font-medium text-error">{error}</p>
              )}
            </li>
          );
        })}
      </ul>

      <button
        type="button"
        onClick={() =>
          changeRows((current) => [
            ...current,
            {
              key: crypto.randomUUID(),
              id: null,
              name: "",
              isVisible: true,
              products: 0,
            },
          ])
        }
        className="mt-4 flex min-h-11 items-center gap-2 font-medium text-action hover:text-action-dark"
      >
        <Plus size={18} />
        ضيفي قسم
      </button>

      <SaveBar saving={saving} label="احفظي الأقسام" />
    </form>
  );
}
