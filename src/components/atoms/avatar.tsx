import Image from 'next/image';

type AvatarProps = {
  src: string;
  alt: string;
  size: number;
  roundedClassName?: string;
};

export function Avatar({ src, alt, size, roundedClassName = 'rounded-full' }: AvatarProps) {
  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      draggable={false}
      className={`object-cover ${roundedClassName}`}
      style={{ width: size, height: size }}
    />
  );
}
