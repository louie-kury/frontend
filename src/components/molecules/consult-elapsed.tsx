export function ConsultElapsed({
  elapsed,
  tone = 'dark',
  submit = false,
  form,
}: {
  elapsed: string;
  tone?: 'dark' | 'light';
  submit?: boolean;
  form?: string;
}) {
  const chip =
    tone === 'dark'
      ? 'inline-flex items-center gap-2 rounded-full bg-black/45 px-3 py-1.5 text-white backdrop-blur-sm'
      : 'inline-flex items-center gap-1.5';
  const body = (
    <>
      <span
        className={`size-1.5 shrink-0 rounded-full ${tone === 'dark' ? 'bg-[#8fd0a8]' : 'bg-[#38684f]'}`}
      />
      <span
        className={`text-[11px] leading-4 font-medium ${tone === 'light' ? 'text-[#38684f]' : ''}`}
      >
        상담
      </span>
      <span
        className={`font-mono text-[13px] leading-4 font-medium tabular-nums ${tone === 'light' ? 'text-[#38684f]' : ''}`}
      >
        {elapsed}
      </span>
    </>
  );
  if (submit) {
    return (
      <button
        type="submit"
        form={form}
        name="intent"
        value="open-extend"
        aria-label={`상담 시간 ${elapsed}, 연장`}
        className={chip}
      >
        {body}
      </button>
    );
  }
  return (
    <p className={chip} aria-label={`상담 시간 ${elapsed}`}>
      {body}
    </p>
  );
}
