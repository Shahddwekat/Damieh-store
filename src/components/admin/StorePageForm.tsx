"use client";

import { useState, type FormEvent } from "react";
import { ExternalLink } from "lucide-react";
import { saveStorePage } from "@/app/admin/(panel)/actions";
import SaveBar from "@/components/admin/SaveBar";
import { useSave } from "@/components/admin/useSave";
import FormField, { inputStyle } from "@/components/FormField";
import type { AdminStorePage } from "@/lib/admin-store";
import { getBlanks } from "@/lib/store-pages";

export default function StorePageForm({ page }: { page: AdminStorePage }) {
  const saving = useSave();
  const [body, setBody] = useState(page.body);
  const [isVisible, setIsVisible] = useState(page.is_visible);
  const blanks = getBlanks(body);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    saving.save(() => saveStorePage({ slug: page.slug, body, isVisible }));
  }

  return (
    <details className="rounded-lg border border-ink/10 bg-surface">
      <summary className="flex min-h-14 cursor-pointer items-center justify-between gap-4 px-5 py-3 md:px-6">
        <h2 className="text-xl font-bold">{page.title}</h2>
        <span
          className={`text-sm font-medium ${page.is_visible ? "text-success" : "text-muted"}`}
        >
          {page.is_visible ? "ظاهرة بالمتجر" : "مخفية"}
        </span>
      </summary>

      <form
        noValidate
        onSubmit={handleSubmit}
        className="border-t border-ink/10 p-5 md:p-6"
      >
        <FormField label="نص الصفحة" error={saving.errors.body}>
          {(field) => (
            <textarea
              {...field}
              value={body}
              rows={16}
              maxLength={6000}
              onChange={(event) => {
                saving.clearSaved();
                setBody(event.target.value);
              }}
              className={`${inputStyle} leading-8`}
            />
          )}
        </FormField>

        {blanks.length > 0 && (
          <div className="mt-3">
            <p className="font-medium">لسا بدهم جواب:</p>
            <ul className="mt-1 list-disc ps-5 leading-7 text-muted">
              {blanks.map((blank, index) => (
                <li key={index}>{blank.slice(1, -1)}</li>
              ))}
            </ul>
          </div>
        )}

        <label className="mt-4 flex min-h-11 w-fit cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            checked={isVisible}
            onChange={(event) => {
              saving.clearSaved();
              setIsVisible(event.target.checked);
            }}
            className="size-5 accent-action"
          />
          ظاهرة بالمتجر
        </label>

        {page.is_visible && (
          <a
            href={`/info/${page.slug}`}
            target="_blank"
            className="flex min-h-11 w-fit items-center gap-2 underline underline-offset-4 hover:text-action"
          >
            <ExternalLink size={16} />
            شوفي الصفحة
          </a>
        )}

        <SaveBar saving={saving} label="احفظي الصفحة" />
      </form>
    </details>
  );
}
