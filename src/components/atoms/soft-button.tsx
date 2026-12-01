type SoftButtonProps = {
  children: string;
  onClick?: () => void;
  className?: string;
};

export function SoftButton({ children, onClick, className = '' }: SoftButtonProps) {
  return (
    <button
      type="button"
      onPointerDown={(event) => event.stopPropagation()}
      onClick={onClick}
      className={`flex h-8 w-[72px] shrink-0 touch-manipulation items-center justify-center rounded-[10px] bg-white/12 text-[11px] font-medium text-white ${className}`}
    >
      {children}
    </button>
  );
}
