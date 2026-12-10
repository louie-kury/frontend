export function BoardPostImages({
  images,
  onOpen,
}: {
  images: string[];
  onOpen: (src: string) => void;
}) {
  if (!images.length) return null;
  return (
    <div className="mt-2 flex gap-2 overflow-x-auto">
      {images.map((src) => (
        <button
          key={src}
          type="button"
          onClick={() => onOpen(src)}
          className="shrink-0 overflow-hidden rounded-xl"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt="첨부 이미지" className="size-16 object-cover" />
        </button>
      ))}
    </div>
  );
}
