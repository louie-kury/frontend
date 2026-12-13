export function ProfileMark({
  src,
  name,
  size = 32,
}: {
  src?: string;
  name: string;
  size?: number;
}) {
  const initial = name.trim().slice(0, 1) || '?';
  return (
    <span
      className="flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-[#efe4dc] font-medium text-[#4e3b3d]"
      style={{ width: size, height: size, fontSize: Math.max(10, Math.round(size * 0.4)) }}
    >
      {src ? (
        // Sample portraits include SVG marks that next/image does not size as covers.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={src} alt="" className="size-full object-cover" />
      ) : (
        initial
      )}
    </span>
  );
}
