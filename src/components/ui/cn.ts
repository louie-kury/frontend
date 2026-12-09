export function joinClass(...parts: Array<string | false | null | undefined>) {
  return parts.filter(Boolean).join(' ');
}
