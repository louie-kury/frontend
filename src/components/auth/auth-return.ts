const AUTH_FLOW = ['/login', '/signup', '/find-id', '/find-password', '/auth'];

export function isAuthFlowPath(pathname: string) {
  return AUTH_FLOW.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

export function safeAuthReturn(stored: string | null) {
  if (!stored || !stored.startsWith('/') || stored.startsWith('//') || stored.includes('\\')) {
    return '/';
  }
  const path = stored.split(/[?#]/)[0] || '/';
  if (isAuthFlowPath(path)) return '/';
  return stored;
}

const STORAGE_KEY = 'pawintalk-auth-return';

export function rememberAuthReturn(pathname: string, search = '') {
  if (isAuthFlowPath(pathname)) return;
  const next = `${pathname}${search}`;
  try {
    sessionStorage.setItem(STORAGE_KEY, next);
  } catch {
    // 저장할 수 없으면 닫기는 홈으로 돌아간다.
  }
}

export function authReturnPath() {
  try {
    return safeAuthReturn(sessionStorage.getItem(STORAGE_KEY));
  } catch {
    return '/';
  }
}
