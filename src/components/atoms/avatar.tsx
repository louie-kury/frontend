import Image from 'next/image';

type AvatarProps = {
  src: string;
  alt: string;
  size: number;
  roundedClassName?: string;
};

export function Avatar({ src, alt, size, roundedClassName = 'rounded-full' }: AvatarProps) {
  if (!src) {
    return (
      <span
        role="img"
        aria-label={alt}
        className={`flex items-center justify-center bg-white/30 text-sm font-bold text-white ${roundedClassName}`}
        style={{ width: size, height: size }}
      >
        {alt.slice(0, 1)}
      </span>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      draggable={false}
      unoptimized={src.startsWith('/api/')}
      className={`object-cover ${roundedClassName}`}
      style={{ width: size, height: size }}
    />
  );
}
