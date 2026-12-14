'use client';

import { useRouter } from 'next/navigation';

export function QuerySelect({
  label,
  pathname,
  name,
  value,
  options,
  query,
  layout = 'plain',
}: {
  label: string;
  pathname: string;
  name: string;
  value: string;
  options: readonly string[];
  query: Record<string, string>;
  layout?: 'plain' | 'field' | 'inline';
}) {
  const router = useRouter();
  const labelClass = layout === 'plain' ? 'sr-only' : 'text-xs font-medium text-[#8d7266]';
  const selectClass =
    layout === 'field'
      ? 'h-11 w-full rounded-xl border-0 bg-[#faf6f2] px-3 text-sm text-[#4e3b3d]'
      : layout === 'inline'
        ? 'h-9 rounded-xl border border-[#e6d8d2] bg-white px-2 text-xs text-[#4e3b3d]'
        : 'h-9 rounded-xl bg-white px-3';
  return (
    <label
      className={
        layout === 'field'
          ? 'flex min-w-0 flex-1 flex-col gap-1.5'
          : 'flex items-center gap-2 text-xs font-bold text-[#4e3b3d]'
      }
    >
      <span className={labelClass}>{label}</span>
      <select
        aria-label={label}
        value={value}
        onChange={(event) => {
          const params = new URLSearchParams(query);
          params.set(name, event.target.value);
          const text = params.toString();
          router.push(text ? `${pathname}?${text}` : pathname);
        }}
        className={selectClass}
      >
        {options.map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
    </label>
  );
}
