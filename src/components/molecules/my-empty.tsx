import type { ReactNode } from 'react';
import { Text } from '@/components/ui/type';

export function MyEmpty({
  title,
  body,
  action,
}: {
  title: string;
  body?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center rounded-[22px] border border-dashed border-[#eadfd9] bg-white px-5 py-10 text-center">
      <Text weight="bold">{title}</Text>
      {body ? (
        <Text size="caption" tone="muted" className="mt-1">
          {body}
        </Text>
      ) : null}
      {action ? <div className="mt-4 w-full">{action}</div> : null}
    </div>
  );
}
