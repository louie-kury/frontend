export function SignupCheckBox({
  name,
  value,
  label,
  defaultChecked = false,
}: {
  name: string;
  value?: string;
  label: string;
  defaultChecked?: boolean;
}) {
  return (
    <label className="flex min-h-11 w-full items-center gap-2.5 text-left text-sm text-[#4e3b3d]">
      <input
        type="checkbox"
        name={name}
        value={value}
        defaultChecked={defaultChecked}
        className="size-6 shrink-0 accent-[#4e3b3d]"
      />
      <span className="min-w-0 flex-1">{label}</span>
    </label>
  );
}
