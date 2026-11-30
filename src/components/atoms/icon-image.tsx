import Image from 'next/image';

type IconImageProps = {
  src: string;
  alt: string;
  size: number;
};

export function IconImage({ src, alt, size }: IconImageProps) {
  return (
    <Image
      src={src}
      alt={alt}
      width={size}
      height={size}
      draggable={false}
      className="object-contain"
      style={{ width: size, height: size }}
    />
  );
}
