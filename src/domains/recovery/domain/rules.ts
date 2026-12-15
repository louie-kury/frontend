const LOGIN_ID = /^[A-Za-z0-9]{4,20}$/;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const CODE = /^[0-9]{6}$/;

export function loginIdIssue(value: string) {
  return LOGIN_ID.test(value.trim()) ? '' : '아이디는 영문과 숫자 4~20자로 입력해 주세요.';
}

export function emailIssue(value: string) {
  return EMAIL.test(value.trim()) ? '' : '이메일 형식을 확인해 주세요.';
}

export function codeIssue(value: string) {
  return CODE.test(value.trim()) ? '' : '인증번호는 숫자 6자리로 입력해 주세요.';
}

export function passwordIssue(password: string, confirm: string, loginId: string) {
  const length = [...password].length;
  if (length < 8 || length > 64) return '비밀번호는 8~64자로 입력해 주세요.';
  if (
    [...password].some((char) => {
      const code = char.codePointAt(0) ?? 0;
      return code < 32 || code === 127;
    })
  ) {
    return '비밀번호에 제어 문자를 넣을 수 없습니다.';
  }
  if (password.replace(/\s/g, '') === '') return '공백만으로는 비밀번호를 만들 수 없습니다.';
  if (password.toLowerCase() === loginId.trim().toLowerCase()) {
    return '비밀번호는 아이디와 다르게 입력해 주세요.';
  }
  if (password !== confirm) return '비밀번호 확인이 일치하지 않습니다.';
  return '';
}
