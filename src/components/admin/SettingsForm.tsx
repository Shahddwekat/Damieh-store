"use client";

import { useState, type FormEvent } from "react";
import { saveSettings } from "@/app/admin/(panel)/actions";
import ImageUploader from "@/components/admin/ImageUploader";
import SaveBar from "@/components/admin/SaveBar";
import { useSave } from "@/components/admin/useSave";
import FormField, { inputStyle } from "@/components/FormField";
import type { AdminSettings } from "@/lib/admin-store";
import { toNumber } from "@/lib/dashboard-schemas";

const card = "space-y-5 rounded-lg border border-ink/10 bg-surface p-5 md:p-6";

const heroStyles = [
  {
    value: "charms",
    name: "حقيبة وتشارمز",
    hint: "الزبونة بتسحب التشارمز على الحقيبة",
  },
  {
    value: "case",
    name: "كفر وتشارمز",
    hint: "الزبونة بتسحب التشارمز على الكفر",
  },
  { value: "photos", name: "صور", hint: "صورك إنتِ على كل الشاشة" },
] as const;

export default function SettingsForm({
  settings,
}: {
  settings: AdminSettings;
}) {
  const saving = useSave();
  const [values, setValues] = useState({
    heroTitle: settings.hero_title,
    heroText: settings.hero_text,
    announcement: settings.announcement ?? "",
    whatsappNumber: settings.whatsapp_number ?? "",
    instagramUrl: settings.instagram_url ?? "",
    tiktokUrl: settings.tiktok_url ?? "",
    lowStockLimit: String(settings.low_stock_limit),
    staleMonths: String(settings.stale_months),
    eraseMonths: String(settings.erase_months),
    registerNumber: settings.register_number ?? "",
  });

  const [heroStyle, setHeroStyle] = useState(settings.hero_style);
  const [heroImages, setHeroImages] = useState(settings.hero_images);
  const [isUploading, setIsUploading] = useState(false);

  // Connects one input to its value
  function bind(name: keyof typeof values) {
    return {
      value: values[name],
      onChange: (event: { target: { value: string } }) => {
        saving.clearSaved();
        setValues((current) => ({ ...current, [name]: event.target.value }));
      },
      className: inputStyle,
    };
  }

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    // The photo must arrive before the page is saved
    if (isUploading) return;
    saving.save(() =>
      saveSettings({
        ...values,
        heroStyle,
        heroImages,
        lowStockLimit: toNumber(values.lowStockLimit) ?? NaN,
        staleMonths: toNumber(values.staleMonths) ?? NaN,
        eraseMonths: toNumber(values.eraseMonths) ?? NaN,
      }),
    );
  }

  const { errors } = saving;
  // The problem can be in the list, or in one of its photos
  const heroError = Object.entries(errors).find(([field]) =>
    field.startsWith("heroImages"),
  )?.[1];

  return (
    <form noValidate onSubmit={handleSubmit} className="mt-6 max-w-2xl">
      <div className="space-y-6">
        <section className={card}>
          <h2 className="text-xl font-bold">الصفحة الرئيسية</h2>
          <FormField label="العنوان الكبير" error={errors.heroTitle}>
            {(field) => <input {...field} {...bind("heroTitle")} />}
          </FormField>
          <FormField label="النص تحته" error={errors.heroText}>
            {(field) => <textarea {...field} {...bind("heroText")} rows={2} />}
          </FormField>
          <fieldset>
            <legend className="font-medium">شكل الواجهة</legend>
            <div className="mt-2 grid gap-3 sm:grid-cols-3">
              {heroStyles.map((style) => (
                <label
                  key={style.value}
                  className="flex min-h-11 cursor-pointer items-start gap-3 rounded-md border border-ink/20 p-3 has-checked:border-action has-checked:ring-1 has-checked:ring-action"
                >
                  <input
                    type="radio"
                    name="heroStyle"
                    checked={heroStyle === style.value}
                    onChange={() => {
                      saving.clearSaved();
                      setHeroStyle(style.value);
                    }}
                    className="mt-1 size-5 accent-action"
                  />
                  <span>
                    {style.name}
                    <span className="block text-sm text-muted">
                      {style.hint}
                    </span>
                  </span>
                </label>
              ))}
            </div>
          </fieldset>
          {heroStyle === "photos" && (
            <div>
              <p className="font-medium">الصور</p>
              <p className="mb-3 mt-1 text-sm text-muted">
                لحد 5 صور بالعرض، وبيتبدّلوا لحالهم. خلّي المنتج على شمال الصورة،
                لأنه الكلام بيجي على اليمين.
              </p>
              <ImageUploader
                maxImages={5}
                images={heroImages}
                onChange={(update) => {
                  saving.clearSaved();
                  setHeroImages(update);
                }}
                onBusyChange={setIsUploading}
              />
              {heroError && (
                <p className="mt-2 text-sm font-medium text-error">
                  {heroError}
                </p>
              )}
            </div>
          )}
          <FormField
            label="شريط الإعلان فوق"
            optional
            error={errors.announcement}
          >
            {(field) => (
              <input
                {...field}
                {...bind("announcement")}
                placeholder="مثلاً: خصم 10% لآخر الأسبوع"
              />
            )}
          </FormField>
        </section>

        <section className={card}>
          <h2 className="text-xl font-bold">التواصل</h2>
          <FormField
            label="رقم الواتساب"
            optional
            error={errors.whatsappNumber}
          >
            {(field) => (
              <input
                {...field}
                {...bind("whatsappNumber")}
                type="tel"
                dir="ltr"
                placeholder="970599123456"
                className={`${inputStyle} text-right`}
              />
            )}
          </FormField>
          <FormField label="رابط إنستغرام" optional error={errors.instagramUrl}>
            {(field) => (
              <input
                {...field}
                {...bind("instagramUrl")}
                type="url"
                dir="ltr"
              />
            )}
          </FormField>
          <FormField label="رابط تيك توك" optional error={errors.tiktokUrl}>
            {(field) => (
              <input {...field} {...bind("tiktokUrl")} type="url" dir="ltr" />
            )}
          </FormField>
          <FormField
            label="رقم المتجر بسجل التجارة الإلكترونية"
            optional
            error={errors.registerNumber}
          >
            {(field) => <input {...field} {...bind("registerNumber")} />}
          </FormField>
        </section>

        <section className={card}>
          <h2 className="text-xl font-bold">التذكيرات</h2>
          <FormField
            label="نبّهيني لما يضل من القطعة هالعدد أو أقل"
            error={errors.lowStockLimit}
          >
            {(field) => (
              <input
                {...field}
                {...bind("lowStockLimit")}
                type="number"
                min={0}
                inputMode="numeric"
                className={`${inputStyle} max-w-32 block`}
              />
            )}
          </FormField>
          <FormField
            label="ذكّريني بالمنتجات اللي ما انباعت من كم شهر"
            error={errors.staleMonths}
          >
            {(field) => (
              <input
                {...field}
                {...bind("staleMonths")}
                type="number"
                min={1}
                max={24}
                inputMode="numeric"
                className={`${inputStyle} max-w-32 block`}
              />
            )}
          </FormField>
          <FormField
            label="ذكّريني أمسح بيانات الزباين بعد كم شهر من ما يخلص الطلب"
            error={errors.eraseMonths}
          >
            {(field) => (
              <input
                {...field}
                {...bind("eraseMonths")}
                type="number"
                min={1}
                max={120}
                inputMode="numeric"
                className={`${inputStyle} max-w-32 block`}
              />
            )}
          </FormField>
        </section>
      </div>

      <SaveBar saving={saving} label="احفظي الإعدادات" />
    </form>
  );
}
