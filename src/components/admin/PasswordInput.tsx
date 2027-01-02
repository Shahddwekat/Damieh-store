"use client";

import { useState, type ComponentProps } from "react";
import { Eye, EyeOff } from "lucide-react";
import FormField, { inputStyle } from "@/components/FormField";

type PasswordInputProps = Omit<ComponentProps<"input">, "type"> & {
  label: string;
};

export default function PasswordInput({ label, ...input }: PasswordInputProps) {
  const [isShown, setIsShown] = useState(false);

  return (
    <FormField label={label}>
      {(field) => (
        <div className="relative mt-2">
          {/* Edge has its own eye, which comes and goes */}
          <input
            {...field}
            required
            dir="ltr"
            {...input}
            type={isShown ? "text" : "password"}
            className={`${inputStyle} mt-0! pr-13! [&::-ms-reveal]:hidden`}
          />
          <button
            type="button"
            aria-label={isShown ? "اخفي كلمة السر" : "اظهري كلمة السر"}
            onClick={() => setIsShown(!isShown)}
            className="absolute inset-y-0 right-0 flex w-12 cursor-pointer items-center justify-center text-muted hover:text-action"
          >
            {isShown ? <EyeOff size={20} /> : <Eye size={20} />}
          </button>
        </div>
      )}
    </FormField>
  );
}
