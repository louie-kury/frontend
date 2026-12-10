import { joinClass } from '@/components/ui/cn';

function Skeleton({ className = '', ...props }: React.ComponentProps<'div'>) {
  return (
    <div
      data-slot="skeleton"
      className={joinClass(
        'animate-pulse bg-accent motion-reduce:animate-none',
        className.includes('rounded') ? '' : 'rounded-md',
        className,
      )}
      {...props}
    />
  );
}

export { Skeleton };
