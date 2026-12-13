import { Avatar } from '@/components/atoms/avatar';

type VetRowProps = {
  name: string;
  field: string;
  line: string;
  photo: string;
};

export function VetRow({ name, field, line, photo }: VetRowProps) {
  return (
    <div className="flex items-center gap-3">
      <Avatar src={photo} alt="" size={56} roundedClassName="rounded-[20px]" />
      <div className="min-w-0 flex-1">
        <p className="text-[13px] leading-5 font-bold text-[#4e3b3d]">{name}</p>
        <p className="text-[11px] leading-[17px] font-medium text-[#77565e]">{field}</p>
        <p className="text-[10px] leading-[15px] text-[#7d6969]">{line}</p>
      </div>
    </div>
  );
}
