import type { Saving } from "@/components/admin/useSave";

type SaveBarProps = {
  saving: Saving;
  label: string;
};

// The save button, and the answer next to it
export default function SaveBar({ saving, label }: SaveBarProps) {
  return (
    <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-3">
      <button
        type="submit"
        disabled={saving.isSaving}
        className="min-h-12 w-full rounded-md bg-action px-10 font-medium text-white transition-colors hover:bg-action-dark disabled:opacity-60 sm:w-auto"
      >
        {saving.isSaving ? "عم نحفظ..." : label}
      </button>
      <p
        role="status"
        className={`font-medium ${saving.message ? "text-error" : "text-success"}`}
      >
        {saving.message ?? (saving.isSaved && "انحفظت التغييرات.")}
      </p>
    </div>
  );
}
