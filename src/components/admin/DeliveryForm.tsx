"use client";

import { useState, type FormEvent } from "react";
import { Plus, Trash2 } from "lucide-react";
import { saveDelivery } from "@/app/admin/(panel)/actions";
import MoveButtons, { moveItem } from "@/components/admin/MoveButtons";
import SaveBar from "@/components/admin/SaveBar";
import { useSave, type Saving } from "@/components/admin/useSave";
import FormField, { inputStyle } from "@/components/FormField";
import type { AdminRegion } from "@/lib/admin-store";
import { toNumber } from "@/lib/dashboard-schemas";

type CityRow = { key: string; name: string; fee: string };

type RegionRow = {
  key: string;
  id: number | null;
  name: string;
  fee: string;
  estimatedTime: string;
  isEnabled: boolean;
  cities: CityRow[];
};

type DeliveryFormProps = {
  regions: AdminRegion[];
};

// After saving, the new key loads the rows again as the database has them
export default function DeliveryForm({ regions }: DeliveryFormProps) {
  const saving = useSave();
  return <Form key={JSON.stringify(regions)} regions={regions} saving={saving} />;
}

function Form({ regions, saving }: DeliveryFormProps & { saving: Saving }) {
  const [rows, setRows] = useState<RegionRow[]>(() =>
    regions.map((region) => ({
      key: String(region.id),
      id: region.id,
      name: region.name,
      fee: region.fee === null ? "" : String(region.fee),
      estimatedTime: region.estimated_time ?? "",
      isEnabled: region.is_enabled,
      cities: region.delivery_cities.map((city) => ({
        key: city.name,
        name: city.name,
        fee: city.fee === null ? "" : String(city.fee),
      })),
    })),
  );

  function changeRows(change: (current: RegionRow[]) => RegionRow[]) {
    saving.clearSaved();
    setRows(change);
  }

  function updateRow(key: string, changes: Partial<RegionRow>) {
    changeRows((current) =>
      current.map((row) => (row.key === key ? { ...row, ...changes } : row)),
    );
  }

  function updateCity(row: RegionRow, key: string, changes: Partial<CityRow>) {
    updateRow(row.key, {
      cities: row.cities.map((city) =>
        city.key === key ? { ...city, ...changes } : city,
      ),
    });
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    saving.save(() =>
      saveDelivery({
        regions: rows.map((row) => ({
          id: row.id,
          name: row.name,
          fee: toNumber(row.fee),
          estimatedTime: row.estimatedTime,
          isEnabled: row.isEnabled,
          cities: row.cities.map((city) => ({
            name: city.name,
            fee: toNumber(city.fee),
          })),
        })),
      }),
    );
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-6">
      <ul className="space-y-4">
        {rows.map((row, index) => {
          const path = `regions.${index}`;
          const label = row.name || "المنطقة الجديدة";

          return (
            <li
              key={row.key}
              className="rounded-lg border border-ink/10 bg-surface p-5 md:p-6"
            >
              <div className="flex items-center justify-between gap-3">
                <label className="flex min-h-11 items-center gap-3 font-medium">
                  <input
                    type="checkbox"
                    checked={row.isEnabled}
                    onChange={(event) =>
                      updateRow(row.key, { isEnabled: event.target.checked })
                    }
                    className="size-5 accent-action"
                  />
                  بنوصّل لهون
                </label>
                <div className="flex">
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
                    onClick={() =>
                      changeRows((current) =>
                        current.filter((item) => item.key !== row.key),
                      )
                    }
                    className="flex size-11 items-center justify-center text-muted hover:text-action"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>

              <div className="mt-3 grid gap-5 sm:grid-cols-[2fr_1fr_1fr]">
                <FormField label="المنطقة" error={saving.errors[`${path}.name`]}>
                  {(field) => (
                    <input
                      {...field}
                      value={row.name}
                      onChange={(event) =>
                        updateRow(row.key, { name: event.target.value })
                      }
                      className={inputStyle}
                    />
                  )}
                </FormField>
                <FormField label="السعر (₪)" error={saving.errors[`${path}.fee`]}>
                  {(field) => (
                    <input
                      {...field}
                      type="number"
                      min={0}
                      step="any"
                      inputMode="decimal"
                      value={row.fee}
                      onChange={(event) =>
                        updateRow(row.key, { fee: event.target.value })
                      }
                      className={inputStyle}
                    />
                  )}
                </FormField>
                <FormField
                  label="المدة"
                  optional
                  error={saving.errors[`${path}.estimatedTime`]}
                >
                  {(field) => (
                    <input
                      {...field}
                      value={row.estimatedTime}
                      placeholder="مثلاً: 2-3 أيام"
                      onChange={(event) =>
                        updateRow(row.key, { estimatedTime: event.target.value })
                      }
                      className={inputStyle}
                    />
                  )}
                </FormField>
              </div>

              {row.cities.length > 0 && (
                <div className="mt-6 border-t border-ink/10 pt-4">
                  <p className="text-sm text-muted">
                    الزبونة بتختار من هالمدن بس. مدينة بدون سعر بتاخد سعر المنطقة.
                  </p>
                  <ul className="mt-3 space-y-2">
                    {row.cities.map((city, cityIndex) => {
                      const error =
                        saving.errors[`${path}.cities.${cityIndex}.name`] ??
                        saving.errors[`${path}.cities.${cityIndex}.fee`];

                      return (
                        <li key={city.key}>
                          <div className="grid grid-cols-[1fr_96px_44px] gap-2">
                            <input
                              aria-label="اسم المدينة"
                              aria-invalid={Boolean(error)}
                              placeholder="اسم المدينة"
                              value={city.name}
                              onChange={(event) =>
                                updateCity(row, city.key, {
                                  name: event.target.value,
                                })
                              }
                              className="min-h-11 min-w-0 rounded-md border border-ink/20 bg-surface px-3 aria-invalid:border-error"
                            />
                            <input
                              type="number"
                              min={0}
                              step="any"
                              inputMode="decimal"
                              aria-label={`سعر التوصيل لـ ${city.name || "المدينة"}`}
                              placeholder={row.fee || "السعر"}
                              value={city.fee}
                              onChange={(event) =>
                                updateCity(row, city.key, {
                                  fee: event.target.value,
                                })
                              }
                              className="min-h-11 min-w-0 rounded-md border border-ink/20 bg-surface px-3"
                            />
                            <button
                              type="button"
                              aria-label={`حذف ${city.name || "المدينة"}`}
                              onClick={() =>
                                updateRow(row.key, {
                                  cities: row.cities.filter(
                                    (item) => item.key !== city.key,
                                  ),
                                })
                              }
                              className="flex size-11 items-center justify-center text-muted hover:text-action"
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                          {error && (
                            <p className="mt-1 text-sm font-medium text-error">
                              {error}
                            </p>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </div>
              )}

              <button
                type="button"
                onClick={() =>
                  updateRow(row.key, {
                    cities: [
                      ...row.cities,
                      { key: crypto.randomUUID(), name: "", fee: "" },
                    ],
                  })
                }
                className="mt-3 flex min-h-11 items-center gap-2 font-medium text-action hover:text-action-dark"
              >
                <Plus size={18} />
                ضيفي مدينة
              </button>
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
              fee: "",
              estimatedTime: "",
              isEnabled: true,
              cities: [],
            },
          ])
        }
        className="mt-4 flex min-h-11 items-center gap-2 font-medium text-action hover:text-action-dark"
      >
        <Plus size={18} />
        ضيفي منطقة
      </button>

      <SaveBar saving={saving} label="احفظي التوصيل" />
    </form>
  );
}
