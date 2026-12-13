import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { authPrefixList, authUrlList, withoutAuthUrlList } from '@/config/initial';
import { readServerSession } from '@/lib/serverSession';
import { RETURN_TO_COOKIE, encodeReturnTo, returnToCookieOptions } from '@/lib/returnTo';

async function isLoggedIn(request: NextRequest) {
  let sessionId: unknown;
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });
    sessionId = token?.sessionId;
  } catch {
    return false;
  }
  return (await readServerSession(sessionId)) !== null;
}

function requiresAuth(pathname: string) {
  if (authUrlList.includes(pathname)) {
    return true;
  }
  return authPrefixList.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

function loginRedirect(request: NextRequest) {
  const response = NextResponse.redirect(new URL('/login', request.url));
  response.cookies.set(
    RETURN_TO_COOKIE,
    encodeReturnTo(`${request.nextUrl.pathname}${request.nextUrl.search}`),
    returnToCookieOptions(),
  );
  return response;
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (withoutAuthUrlList.includes(pathname)) {
    return NextResponse.next();
  }

  if (requiresAuth(pathname)) {
    try {
      if (!(await isLoggedIn(request))) return loginRedirect(request);
    } catch {
      return new NextResponse('인증 서비스를 일시적으로 이용할 수 없습니다.', {
        status: 503,
        headers: { 'Cache-Control': 'no-store', 'Retry-After': '5' },
      });
    }
  }
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/login',
    '/signup',
    '/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)',
  ],
};
