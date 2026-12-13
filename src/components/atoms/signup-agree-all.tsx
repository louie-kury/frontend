'use client';

export function SignupAgreeAll({ label }: { label: string }) {
  return (
    <button
      type="button"
      className="flex min-h-11 w-full items-center gap-2.5 text-left text-sm font-bold text-[#4e3b3d]"
      onClick={(event) => {
        const form = event.currentTarget.form;
        if (!form) {
          return;
        }
        const boxes = [...form.querySelectorAll<HTMLInputElement>('input[name="terms"]')];
        const next = !boxes.every((box) => box.checked);
        boxes.forEach((box) => {
          box.checked = next;
        });
      }}
    >
      {label}
    </button>
  );
}
