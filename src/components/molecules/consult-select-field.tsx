import { ConsultIcon } from '@/components/atoms/consult-icon';
import { Text } from '@/components/ui/type';

export function ConsultSelectField({
  label,
  value,
  placeholder,
  onOpen,
}: {
  label: string;
  value: string;
  placeholder: string;
  onOpen: () => void;
}) {
  return (
    <button type="button" onClick={onOpen} className="flex min-w-0 flex-1 flex-col gap-1 text-left">
      <Text as="span" size="caption" className="whitespace-nowrap">
        {label}
      </Text>
      <span
        className={`flex min-h-[52px] w-full items-center gap-2 rounded-xl border px-3.5 py-2 ${value ? 'border-[#cbb8b4] bg-white' : 'border-[#e4d8d4] bg-[#fffdfa]'}`}
      >
        <Text
          as="span"
          weight={value ? 'medium' : 'regular'}
          tone={value ? 'ink' : 'muted'}
          className="min-w-0 flex-1 truncate"
        >
          {value || placeholder}
        </Text>
        <ConsultIcon name="icon-chevron-down.svg" />
      </span>
    </button>
  );
}
