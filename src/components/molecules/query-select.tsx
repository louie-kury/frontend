'use client';

import { useRouter } from 'next/navigation';

export function QuerySelect({
  label,
  pathname,
  name,
  value,
  options,
  query,
}: {
  label: string;
  pathname: string;
  name: string;
  value: string;
  options: readonly string[];
  query: Record<string, string>;
}) {
  const router = useRouter();
  return (
    <label className="flex items-center gap-2 text-xs font-bold text-[#4e3b3d]">
      <span className="sr-only">{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => {
          const params = new URLSearchParams(query);
          params.set(name, event.target.value);
          const text = params.toString();
          router.push(text ? `${pathname}?${text}` : pathname);
        }}
        className="h-9 rounded-xl bg-white px-3"
      >
        {options.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
    </label>
  );
}
