export function AuthIcon({
  name,
  width,
  height,
  alt = '',
}: {
  name:
    | 'chevron-left'
    | 'chevron-down'
    | 'eye-off'
    | 'camera'
    | 'plus'
    | 'check'
    | 'circle-check'
    | 'toggle-on';
  width: number;
  height: number;
  alt?: string;
}) {
  return <img src={`/auth/${name}.svg`} width={width} height={height} alt={alt} />;
}
