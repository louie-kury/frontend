const iconSize = {
  'icon-chat.svg': [18, 18],
  'icon-check.svg': [16, 16],
  'icon-chevron-down.svg': [24, 24],
  'icon-chevron-left.svg': [24, 24],
  'icon-chevron-right.svg': [18, 18],
  'icon-close.svg': [16, 16],
  'icon-end.svg': [20, 20],
  'icon-mic.svg': [18, 18],
  'icon-pin.svg': [22, 22],
  'icon-plus.svg': [16, 16],
  'icon-camera.svg': [18, 18],
  'icon-search.svg': [22, 22],
  'icon-send.svg': [16, 16],
  'icon-star.svg': [32, 32],
  'icon-star-empty.svg': [32, 32],
  'icon-target.svg': [22, 22],
  'icon-user-x.svg': [56, 56],
  'icon-video.svg': [18, 18],
  'icon-voice.svg': [18, 18],
  'map-pin.svg': [40, 48],
} as const;

type ConsultIconName = keyof typeof iconSize;

export function ConsultIcon({ name, alt = '' }: { name: ConsultIconName; alt?: string }) {
  const [width, height] = iconSize[name];
  return (
    // SVG assets keep the root width and height from the design file.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={`/consult/${name}`} alt={alt} width={width} height={height} draggable={false} />
  );
}
