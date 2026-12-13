const withoutAuthUrlList = ['/login', '/signup'];

const authUrlList: string[] = [];
const authPrefixList: string[] = [];

function validatedCallbackPath(value: unknown) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//')) return null;
  if (value.includes('\\')) return null;

  try {
    const origin = 'https://return-path.invalid';
    const url = new URL(value, origin);
    if (url.origin !== origin) return null;
    const pathname = decodeURIComponent(url.pathname);
    const normalized = pathname.replace(/\/+$/, '').toLowerCase();
    if (
      pathname.includes('\\') ||
      /\s/.test(pathname) ||
      pathname.startsWith('//') ||
      withoutAuthUrlList.includes(normalized) ||
      normalized === '/auth/continue' ||
      normalized === '/auth/remember'
    ) {
      return null;
    }
    return `${url.pathname}${url.search}${url.hash}`;
  } catch {
    return null;
  }
}

function safeCallbackPath(value: string | null | undefined) {
  return validatedCallbackPath(value) ?? '/';
}

export { authPrefixList, authUrlList, safeCallbackPath, validatedCallbackPath, withoutAuthUrlList };
