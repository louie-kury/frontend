import Link from '@/components/ui/app-link';
import { AuthIcon } from '@/components/auth/auth-icon';
import { GoogleLoginButton } from '@/components/molecules/google-login-button';
import { KakaoLoginButton } from '@/components/molecules/kakao-login-button';
import { SessionReplacedNotice } from '@/components/auth/session-replaced-notice';
import { LoginForm } from '@/components/organisms/login-form';
import { LoginErrorNotice } from '@/components/auth/login-error-notice';

export function LoginScreen() {
  return (
    <div className="flex h-full min-h-0 flex-col bg-[#faf6f2] text-[#4e3b3d]">
      <header className="flex h-12 shrink-0 items-center gap-2 px-6">
        <Link href="/" aria-label="뒤로가기" className="flex size-11 items-center justify-center">
          <AuthIcon name="chevron-left" width={24} height={24} alt="" />
        </Link>
        <p className="flex-1 text-center text-sm leading-[22px] font-medium text-[#4e3b3d]">
          로그인
        </p>
        <p className="text-[22px] leading-none font-bold text-[#4e3b3d]">PawInTalk</p>
      </header>
      <div className="flex min-h-0 flex-1 flex-col overflow-y-auto px-6 pt-6 pb-6">
        <h1 className="text-[26px] leading-9 font-bold">
          다시 만나서
          <br />
          반가워요
        </h1>
        <p className="mt-2 text-sm text-[#8d7266]">아이디와 비밀번호로 로그인해요.</p>
        <SessionReplacedNotice />
        <LoginErrorNotice />
        <LoginForm />
        <div className="mt-4 flex items-center justify-center gap-3 text-sm text-[#8d7266]">
          <Link href="/find-id" className="font-medium text-[#4e3b3d]">
            아이디 찾기
          </Link>
          <span aria-hidden="true">|</span>
          <Link href="/find-password" className="font-medium text-[#4e3b3d]">
            비밀번호 찾기
          </Link>
        </div>
        <div className="my-6 flex items-center gap-3 text-xs text-[#8d7266]">
          <span className="h-px flex-1 bg-[#e6d8d2]" />
          또는
          <span className="h-px flex-1 bg-[#e6d8d2]" />
        </div>
        <div className="flex flex-col gap-3">
          <GoogleLoginButton />
          <KakaoLoginButton />
        </div>
        <p className="mt-auto pt-8 text-center text-sm text-[#8d7266]">
          아직 계정이 없나요?{' '}
          <Link href="/signup" className="font-bold text-[#4e3b3d]">
            회원가입
          </Link>
        </p>
      </div>
    </div>
  );
}
