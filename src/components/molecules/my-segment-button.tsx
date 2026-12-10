export function MySegmentButton({
  pressed,
  onClick,
  children,
}: {
  pressed: boolean;
  onClick: () => void;
  children: string;
}) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={`flex h-10 items-center justify-center rounded-xl text-xs font-bold ${pressed ? 'bg-[#4e3b3d] text-white' : 'text-[#8d7266]'}`}
    >
      {children}
    </button>
  );
}
