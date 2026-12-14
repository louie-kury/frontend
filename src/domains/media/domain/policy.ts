export const mediaUsages = [
  'MEMBER_PROFILE',
  'PET_PROFILE',
  'POST_ATTACHMENT',
  'HEALTH_ATTACHMENT',
  'CONSULTATION_ATTACHMENT',
] as const;

export type MediaUsage = (typeof mediaUsages)[number];

const imageBytes = 10_000_000;
const videoBytes = 100_000_000;

const limits: Record<string, number> = {
  'image/jpeg': imageBytes,
  'image/png': imageBytes,
  'image/webp': imageBytes,
  'video/mp4': videoBytes,
};

export function isMediaUsage(value: string): value is MediaUsage {
  return mediaUsages.some((usage) => usage === value);
}

export function inspectMediaFile(
  usage: MediaUsage,
  file: { name: string; type: string; size: number },
) {
  const named = mimeFromName(file.name);
  const declared = normalizeMime(file.type);
  const mime = declared || (named && blankType(file.type) ? named : '');
  if (!mime || !named || mime !== named) {
    return { ok: false as const, message: '파일 형식과 확장자가 맞지 않습니다.' };
  }
  if (mime === 'video/mp4' && usage !== 'POST_ATTACHMENT') {
    return { ok: false as const, message: '이 화면에서는 영상 파일을 올릴 수 없습니다.' };
  }
  if (file.size <= 0 || file.size > limits[mime]) {
    return { ok: false as const, message: '파일 크기가 허용 범위를 벗어났습니다.' };
  }
  return { ok: true as const, mime };
}

export function mediaObjectKey(prefix: string, usage: MediaUsage, mime: string) {
  const root = prefix.endsWith('/') ? prefix : `${prefix}/`;
  const extension =
    mime === 'image/jpeg'
      ? 'jpg'
      : mime === 'image/png'
        ? 'png'
        : mime === 'image/webp'
          ? 'webp'
          : 'mp4';
  return `${root}${usage.toLowerCase()}/${crypto.randomUUID()}.${extension}`;
}

function blankType(value: string) {
  const mime = value.split(';', 1)[0]?.trim().toLowerCase() ?? '';
  return mime === '' || mime === 'application/octet-stream';
}

function normalizeMime(value: string) {
  const mime = value.split(';', 1)[0]?.trim().toLowerCase() ?? '';
  if (mime === 'image/jpg') return 'image/jpeg';
  return limits[mime] ? mime : '';
}

function mimeFromName(name: string) {
  const extension = name.split('.').pop()?.toLowerCase() ?? '';
  if (extension === 'jpg' || extension === 'jpeg') return 'image/jpeg';
  if (extension === 'png') return 'image/png';
  if (extension === 'webp') return 'image/webp';
  if (extension === 'mp4') return 'video/mp4';
  return '';
}
