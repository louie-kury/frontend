import { matchApiUrl } from '@/config/apiuri';
import {
  codeIssue,
  emailIssue,
  loginIdIssue,
  passwordIssue,
} from '@/domains/recovery/domain/rules';
import { springFetch } from '@/lib/fetchClients';

type RecoveryResult = { ok: true; message: string } | { ok: false; message: string };

function notice(
  response: { success: boolean; message?: string; data?: { message?: string } | null },
  fallback: string,
): RecoveryResult {
  if (!response.success) {
    return { ok: false, message: response.message || fallback };
  }
  return { ok: true, message: response.data?.message || response.message || fallback };
}

export async function requestLoginId(email: string): Promise<RecoveryResult> {
  const issue = emailIssue(email);
  if (issue) return { ok: false, message: issue };
  const response = await springFetch.post<{ message?: string }>(matchApiUrl.auth.findLoginId, {
    email: email.trim(),
  });
  return notice(response, '입력한 이메일로 가입된 계정이 있으면 아이디를 보내드립니다.');
}

export async function requestPasswordResetCode(
  loginId: string,
  email: string,
): Promise<RecoveryResult> {
  const issue = loginIdIssue(loginId) || emailIssue(email);
  if (issue) return { ok: false, message: issue };
  const response = await springFetch.post<{ message?: string }>(
    matchApiUrl.auth.passwordResetCode,
    {
      loginId: loginId.trim(),
      email: email.trim(),
    },
  );
  return notice(response, '아이디와 이메일이 일치하는 계정이 있으면 인증번호를 보내드립니다.');
}

export async function verifyPasswordResetCode(
  loginId: string,
  email: string,
  code: string,
): Promise<{ ok: true; resetToken: string } | { ok: false; message: string }> {
  const issue = loginIdIssue(loginId) || emailIssue(email) || codeIssue(code);
  if (issue) return { ok: false, message: issue };
  const response = await springFetch.post<{ resetToken?: string }>(
    matchApiUrl.auth.passwordResetVerify,
    {
      loginId: loginId.trim(),
      email: email.trim(),
      code: code.trim(),
    },
  );
  const resetToken = response.data?.resetToken;
  if (!response.success || !resetToken) {
    return {
      ok: false,
      message:
        response.message ||
        '인증번호를 확인할 수 없습니다. 인증번호를 확인하거나 다시 요청해 주세요.',
    };
  }
  return { ok: true, resetToken };
}

export async function confirmPasswordReset(
  loginId: string,
  resetToken: string,
  password: string,
  passwordConfirm: string,
): Promise<RecoveryResult> {
  const issue = passwordIssue(password, passwordConfirm, loginId);
  if (issue) return { ok: false, message: issue };
  const response = await springFetch.post<{ message?: string }>(
    matchApiUrl.auth.passwordResetConfirm,
    {
      resetToken,
      password,
      passwordConfirm,
    },
  );
  return notice(response, '비밀번호가 재설정되었습니다. 다시 로그인해 주세요.');
}
