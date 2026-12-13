export function SignupChoice({
  name,
  value,
  options,
}: {
  name: string;
  value: string;
  options: string[];
}) {
  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => (
        <label
          key={option}
          className="flex h-12 items-center gap-2 rounded-xl border border-[#e6d8d2] bg-white px-3 text-sm"
        >
          <input type="radio" name={name} value={option} defaultChecked={value === option} />
          {option}
        </label>
      ))}
    </div>
  );
}
