import { Text } from '@/components/ui/type';

export function MyFact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <Text as="span" size="caption" tone="muted" className="w-16 shrink-0">
        {label}
      </Text>
      <Text as="span" size="caption">
        {value}
      </Text>
    </div>
  );
}
