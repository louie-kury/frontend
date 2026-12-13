type TopicChipProps = {
  children: string;
  className: string;
};

export function TopicChip({ children, className }: TopicChipProps) {
  return (
    <span
      className={`rounded-lg px-2 py-1 text-[10px] leading-[15px] font-medium whitespace-nowrap ${className}`}
    >
      {children}
    </span>
  );
}
