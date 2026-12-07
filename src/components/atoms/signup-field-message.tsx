export function SignupFieldMessage({
  tone = 'error',
  children,
}: {
  tone?: 'error' | 'muted';
  children: React.ReactNode;
}) {
  const color = tone === 'error' ? 'text-[#c4513a]' : 'text-[#8d7266]';
  return <p className={`text-sm leading-6 ${color}`}>{children}</p>;
}
