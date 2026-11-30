type SectionHeadingProps = {
  title: string;
  description?: string;
};

export function SectionHeading({ title, description }: SectionHeadingProps) {
  return (
    <div className="flex flex-col gap-1">
      <h2 className="text-xl leading-7 font-bold text-[#4e3b3d]">{title}</h2>
      {description ? <p className="text-xs leading-[18px] text-[#7d6969]">{description}</p> : null}
    </div>
  );
}
