const icons = {
  paw: '/community/paw.svg',
  bubble: '/community/bubble.svg',
  bone: '/community/bone.svg',
  pencil: '/community/pencil.svg',
  bowl: '/community/bowl.svg',
  sparkle: '/community/sparkle.svg',
} as const;

export function PetIcon({
  name,
  className = 'size-4',
}: {
  name: keyof typeof icons;
  className?: string;
}) {
  return <img src={icons[name]} alt="" className={className} />;
}
