import { methodOptions } from '@/domains/consult/domain/catalog';

export function ConsultMethodGlyph({ name }: { name: (typeof methodOptions)[number]['icon'] }) {
  return (
    <span
      aria-hidden
      className="block size-4 bg-current"
      style={{
        WebkitMask: `url(/consult/${name}) center / contain no-repeat`,
        mask: `url(/consult/${name}) center / contain no-repeat`,
      }}
    />
  );
}
