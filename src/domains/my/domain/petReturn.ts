import { validatedCallbackPath } from '@/config/initial';

const FORM_PATH = '/my/pets/new';
const FALLBACK_PATH = '/my/pets';
const origin = 'https://return-path.invalid';

function isRegistrationForm(path: string) {
  const pathname = new URL(path, origin).pathname.replace(/\/+$/, '') || '/';
  return pathname === FORM_PATH;
}

export function petReturnTarget(value: string | null | undefined) {
  const path = validatedCallbackPath(value);
  if (!path || isRegistrationForm(path)) return FALLBACK_PATH;
  return path;
}

export function petRegisterHref(returnTo: string) {
  return petFormBack(FORM_PATH, returnTo);
}

export function petFormBack(back: string, returnTo?: string | null, error?: string) {
  const url = new URL(validatedCallbackPath(back) ?? FORM_PATH, origin);
  if (error) url.searchParams.set('error', error);
  if (returnTo) url.searchParams.set('returnTo', petReturnTarget(returnTo));
  return `${url.pathname}${url.search}`;
}

export function petRegisteredPath(returnTo?: string | null) {
  const url = new URL(petReturnTarget(returnTo), origin);
  url.searchParams.set('notice', 'registered');
  return `${url.pathname}${url.search}${url.hash}`;
}
