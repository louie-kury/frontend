import { NextResponse } from 'next/server';

// 자체 토큰을 반환하던 경로는 폐기하고 NextAuth의 CSRF 보호 로그인으로 통일한다.
export function POST() {
  return NextResponse.json(
    { success: false, message: '로그인 화면에서 다시 로그인해 주세요.' },
    { status: 410, headers: { 'Cache-Control': 'no-store' } },
  );
}
