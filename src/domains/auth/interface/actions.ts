'use server';

import loginSchema from '@/schema/loginSchema';

export type LoginFormState = {
  fieldError: string;
  accepted: boolean;
};

export async function submitLogin(
  _state: LoginFormState,
  formData: FormData,
): Promise<LoginFormState> {
  const userId = formData.get('username');
  const password = formData.get('password');
  const parsed = loginSchema.safeParse({
    userId: typeof userId === 'string' ? userId : '',
    password: typeof password === 'string' ? password : '',
  });
  if (!parsed.success) {
    return {
      fieldError: parsed.error.issues[0]?.message ?? '입력값을 확인해 주세요.',
      accepted: false,
    };
  }
  return { fieldError: '', accepted: true };
}
