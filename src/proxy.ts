import { NextRequest, NextResponse } from 'next/server';
import { getToken } from 'next-auth/jwt';
import { authPrefixList, authUrlList, withoutAuthUrlList } from '@/config/initial';
import { verifyAccessToken } from '@/lib/accessJwt';
import { RETURN_TO_COOKIE, encodeReturnTo, returnToCookieOptions } from '@/lib/returnTo';

async function isLoggedIn(request: NextRequest) {
  try {
    const token = await getToken({
      req: request,
      secret: process.env.NEXTAUTH_SECRET,
    });
    const accessToken = token?.accessToken;
    if (typeof accessToken !== 'string') {
      return false;
    }
    return (await verifyAccessToken(accessToken)) !== null;
  } catch {
    return false;
  }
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
  const loggedIn = await isLoggedIn(request);
  const { pathname } = request.nextUrl;

  if (withoutAuthUrlList.includes(pathname)) {
    return NextResponse.next();
  }

  if (requiresAuth(pathname) && !loggedIn) {
    return loginRedirect(request);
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
