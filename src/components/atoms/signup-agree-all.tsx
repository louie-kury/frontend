'use client';

export function SignupAgreeAll({
  label,
  description,
  defaultChecked = false,
}: {
  label: string;
  description: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex cursor-pointer items-center gap-3 bg-[#f7f1ee] px-4 py-4">
      <input
        type="checkbox"
        data-agree-all=""
        defaultChecked={defaultChecked}
        aria-label={label}
        className="peer sr-only"
        onChange={(event) => {
          const form = event.currentTarget.form;
          if (!form) return;
          const checked = event.currentTarget.checked;
          form.querySelectorAll<HTMLInputElement>('input[name="terms"]').forEach((box) => {
            box.checked = checked;
          });
        }}
      />
      <TermMark />
      <span className="min-w-0 flex-1">
        <span className="block text-sm font-bold text-[#352c32]">{label}</span>
        <span className="mt-0.5 block text-xs leading-[18px] text-[#8d7266]">{description}</span>
      </span>
    </label>
  );
}

export function TermMark() {
  return (
    <span className="flex size-6 shrink-0 items-center justify-center rounded-full border-2 border-[#d9c9c3] text-transparent peer-checked:border-[#4e3b3d] peer-checked:bg-[#4e3b3d] peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-[#4e3b3d] peer-focus-visible:ring-offset-2">
      <svg viewBox="0 0 16 16" aria-hidden className="size-3.5" fill="none">
        <path
          d="M3.5 8.2 6.4 11l6.1-6"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}
