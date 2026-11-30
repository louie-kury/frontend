type RankBadgeProps = {
  children: string;
  className: string;
};

export function RankBadge({ children, className }: RankBadgeProps) {
  return (
    <span
      className={`flex size-8 shrink-0 items-center justify-center rounded-[11px] text-sm leading-5 font-bold ${className}`}
    >
      {children}
    </span>
  );
}
