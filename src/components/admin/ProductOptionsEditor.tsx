"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { phoneModels, sortModels } from "@/lib/phone-models";
import type { OptionType } from "@/lib/types";

// The options as the form holds them. Numbers are text, so a field can be empty.
export type ColorRow = { key: string; name: string; hex: string };
export type SizeRow = { key: string; name: string };
export type StockCell = { id: number | null; stock: string; originalStock: number };

export type Options = {
  type: OptionType;
  colors: ColorRow[];
  sizes: SizeRow[];
  // One cell for each color with each size
  stock: Record<string, StockCell>;
};

// The key of a cell. A product may have only colors, or only sizes.
export function cellKey(colorKey = "", sizeKey = "") {
  return `${colorKey}|${sizeKey}`;
}

export const emptyCell: StockCell = { id: null, stock: "", originalStock: 0 };

type ProductOptionsEditorProps = {
  options: Options;
  onChange: (update: (current: Options) => Options) => void;
};

const input =
  "min-h-11 w-full min-w-0 rounded-md border border-ink/20 bg-surface px-3";
const addButton =
  "flex min-h-11 items-center gap-2 font-medium text-action hover:text-action-dark";
const deleteButton =
  "flex size-11 shrink-0 items-center justify-center text-muted hover:text-action";

export default function ProductOptionsEditor({
  options,
  onChange,
}: ProductOptionsEditorProps) {
  const { type, colors, sizes, stock } = options;
  const [typedModel, setTypedModel] = useState("");
  const [fill, setFill] = useState("");
  const isModel = type === "model";

  function setColors(change: (current: ColorRow[]) => ColorRow[]) {
    onChange((current) => ({ ...current, colors: change(current.colors) }));
  }

  function setSizes(change: (current: SizeRow[]) => SizeRow[]) {
    onChange((current) => ({ ...current, sizes: change(current.sizes) }));
  }

  function toggleModel(name: string) {
    setSizes((current) => {
      if (current.some((item) => item.name === name)) {
        return current.filter((item) => item.name !== name);
      }
      const next = [
        // An empty line from before is not a model
        ...current.filter((item) => item.name.trim()),
        { key: crypto.randomUUID(), name },
      ];
      const order = sortModels(next.map((item) => item.name));
      return next.sort((a, b) => order.indexOf(a.name) - order.indexOf(b.name));
    });
  }

  function addTypedModel() {
    const name = typedModel.trim();
    if (name && !sizes.some((item) => item.name === name)) toggleModel(name);
    setTypedModel("");
  }

  // The table has a row for each size, and a column for each color. With only
  // one of them, it is a simple list.
  const namedColors = colors.filter((item) => item.name.trim());
  const namedSizes = sizes.filter((item) => item.name.trim());
  const rows =
    namedSizes.length > 0 ? namedSizes : [{ key: "", name: "الكمية" }];
  const columns =
    namedColors.length > 0 ? namedColors : [{ key: "", name: "الكمية", hex: "" }];
  const hasTable = namedColors.length > 0 || namedSizes.length > 0;

  function setStock(key: string, value: string) {
    onChange((current) => ({
      ...current,
      stock: {
        ...current.stock,
        [key]: { ...(current.stock[key] ?? emptyCell), stock: value },
      },
    }));
  }

  function fillEmptyCells() {
    onChange((current) => {
      const next = { ...current.stock };
      for (const row of rows) {
        for (const column of columns) {
          const key = cellKey(column.key, row.key);
          const cell = next[key] ?? emptyCell;
          if (cell.stock === "") next[key] = { ...cell, stock: fill };
        }
      }
      return { ...current, stock: next };
    });
  }

  return (
    <div className="mt-4 space-y-7">
      <fieldset>
        <legend className="font-bold">
          الألوان <span className="font-normal text-muted">(اختياري)</span>
        </legend>
        <ul className="mt-2 max-w-sm space-y-2">
          {colors.map((color, index) => (
            <li key={color.key} className="flex gap-2">
              <input
                aria-label={`اسم اللون ${index + 1}`}
                placeholder="مثلاً: زهري"
                maxLength={40}
                value={color.name}
                onChange={(event) => {
                  const name = event.target.value;
                  setColors((current) =>
                    current.map((item) =>
                      item.key === color.key ? { ...item, name } : item,
                    ),
                  );
                }}
                className={input}
              />
              <input
                type="color"
                aria-label={`درجة اللون ${index + 1}`}
                value={color.hex}
                onChange={(event) => {
                  const hex = event.target.value;
                  setColors((current) =>
                    current.map((item) =>
                      item.key === color.key ? { ...item, hex } : item,
                    ),
                  );
                }}
                className="h-11 w-11 shrink-0 cursor-pointer rounded-md border border-ink/20 bg-surface p-1"
              />
              <button
                type="button"
                aria-label={`حذف اللون ${color.name || index + 1}`}
                onClick={() =>
                  setColors((current) =>
                    current.filter((item) => item.key !== color.key),
                  )
                }
                className={deleteButton}
              >
                <Trash2 size={18} />
              </button>
            </li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() =>
            setColors((current) => [
              ...current,
              { key: crypto.randomUUID(), name: "", hex: "#6b3e2e" },
            ])
          }
          className={addButton}
        >
          <Plus size={18} />
          ضيفي لون
        </button>
      </fieldset>

      <fieldset>
        <legend className="font-bold">
          الخيار الثاني{" "}
          <span className="font-normal text-muted">(اختياري)</span>
        </legend>
        <div className="flex gap-6">
          {(
            [
              ["size", "مقاسات"],
              ["model", "نوع الموبايل"],
            ] as const
          ).map(([value, label]) => (
            <label key={value} className="flex min-h-11 items-center gap-2">
              <input
                type="radio"
                name="optionType"
                checked={type === value}
                onChange={() =>
                  onChange((current) => ({ ...current, type: value }))
                }
                className="size-5 accent-action"
              />
              {label}
            </label>
          ))}
        </div>

        {isModel ? (
          <>
            <p className="mt-1 text-sm text-muted">
              اكبسي على الموديلات الموجودة عندك.
            </p>
            <div className="mt-3 flex flex-wrap gap-2">
              {[
                ...phoneModels,
                // Models that were typed by hand
                ...namedSizes
                  .map((item) => item.name)
                  .filter((name) => !phoneModels.includes(name)),
              ].map((name) => (
                <button
                  key={name}
                  type="button"
                  dir="ltr"
                  aria-pressed={sizes.some((item) => item.name === name)}
                  onClick={() => toggleModel(name)}
                  className="min-h-10 rounded-full border border-ink/25 px-3 text-sm transition-colors hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-white"
                >
                  {name}
                </button>
              ))}
            </div>
            <div className="mt-3 flex max-w-sm gap-2">
              <input
                aria-label="موديل ثاني"
                placeholder="موديل ثاني، مثلاً Samsung S24"
                maxLength={40}
                value={typedModel}
                onChange={(event) => setTypedModel(event.target.value)}
                onKeyDown={(event) => {
                  // Enter adds the model, instead of saving the product
                  if (event.key === "Enter") {
                    event.preventDefault();
                    addTypedModel();
                  }
                }}
                className={input}
              />
              <button
                type="button"
                onClick={addTypedModel}
                className="min-h-11 shrink-0 rounded-md border border-ink px-4 font-medium hover:bg-ink hover:text-white"
              >
                ضيفيه
              </button>
            </div>
          </>
        ) : (
          <>
            <ul className="mt-2 flex flex-wrap gap-2">
              {sizes.map((size, index) => (
                <li key={size.key} className="flex">
                  <input
                    aria-label={`المقاس ${index + 1}`}
                    placeholder="مثلاً: 7"
                    maxLength={40}
                    value={size.name}
                    onChange={(event) => {
                      const name = event.target.value;
                      setSizes((current) =>
                        current.map((item) =>
                          item.key === size.key ? { ...item, name } : item,
                        ),
                      );
                    }}
                    className={`${input} max-w-28`}
                  />
                  <button
                    type="button"
                    aria-label={`حذف المقاس ${size.name || index + 1}`}
                    onClick={() =>
                      setSizes((current) =>
                        current.filter((item) => item.key !== size.key),
                      )
                    }
                    className={deleteButton}
                  >
                    <Trash2 size={18} />
                  </button>
                </li>
              ))}
            </ul>
            <button
              type="button"
              onClick={() =>
                setSizes((current) => [
                  ...current,
                  { key: crypto.randomUUID(), name: "" },
                ])
              }
              className={addButton}
            >
              <Plus size={18} />
              ضيفي مقاس
            </button>
          </>
        )}
      </fieldset>

      {hasTable && (
        <fieldset>
          <legend className="font-bold">كم قطعة موجودة؟</legend>
          <p className="mt-1 text-sm text-muted">
            الخانة الفاضية معناها ما في منها، وبتظهر للزبونة إنها نفدت.
          </p>
          <div className="mt-3 flex items-center gap-2">
            <input
              type="number"
              min={0}
              inputMode="numeric"
              aria-label="عدد لكل الخانات الفاضية"
              placeholder="العدد"
              value={fill}
              onChange={(event) => setFill(event.target.value)}
              className={`${input} max-w-24`}
            />
            <button
              type="button"
              disabled={fill === ""}
              onClick={fillEmptyCells}
              className="min-h-11 rounded-md border border-ink px-4 font-medium enabled:hover:bg-ink enabled:hover:text-white disabled:opacity-40"
            >
              عبّي الخانات الفاضية
            </button>
          </div>

          <div className="mt-3 overflow-x-auto">
            <table className="text-start">
              <thead>
                <tr>
                  <td />
                  {columns.map((column) => (
                    <th
                      key={column.key}
                      scope="col"
                      className="min-w-24 px-1 pb-2 text-start text-sm font-medium"
                    >
                      <span className="flex items-center gap-2">
                        {column.hex && (
                          <span
                            className="size-4 shrink-0 rounded-full border border-ink/20"
                            style={{ backgroundColor: column.hex }}
                          />
                        )}
                        {column.name}
                      </span>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map((row) => (
                  <tr key={row.key}>
                    <th
                      scope="row"
                      className="whitespace-nowrap pe-4 text-start text-sm font-medium"
                    >
                      <bdi>{row.name}</bdi>
                    </th>
                    {columns.map((column) => {
                      const key = cellKey(column.key, row.key);
                      return (
                        <td key={column.key} className="p-1">
                          <input
                            type="number"
                            min={0}
                            inputMode="numeric"
                            aria-label={`كمية ${[
                              column.key && column.name,
                              row.key && row.name,
                            ]
                              .filter(Boolean)
                              .join("، ")}`}
                            placeholder="0"
                            value={stock[key]?.stock ?? ""}
                            onChange={(event) => setStock(key, event.target.value)}
                            className={`${input} max-w-24`}
                          />
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </fieldset>
      )}
    </div>
  );
}
