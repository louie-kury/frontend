import { z } from 'zod';

const whitespace = /[\p{White_Space}\u001c-\u001f]/u;

export function normalizeAccountName(value: string) {
  return value.replace(/^[\p{White_Space}\u001c-\u001f]+|[\p{White_Space}\u001c-\u001f]+$/gu, '');
}

export const accountChangesSchema = z
  .strictObject({
    name: z
      .string()
      .transform(normalizeAccountName)
      .refine(
        (value) => [...value].length >= 2 && [...value].length <= 50 && !whitespace.test(value),
        '성명은 공백 없이 2~50자로 입력해 주세요.',
      )
      .optional(),
    phoneNumber: z
      .string()
      .regex(/^010[0-9]{8}$/, '연락처는 010으로 시작하는 숫자 11자리로 입력해 주세요.')
      .optional(),
    address: z
      .string()
      .refine(
        (value) =>
          [...value].length >= 1 &&
          [...value].length <= 255 &&
          value.replace(/[\p{White_Space}\u001c-\u001f]/gu, '').length > 0,
        '주소는 공백만 입력할 수 없으며 1~255자로 입력해 주세요.',
      )
      .optional(),
  })
  .refine(
    (value) => Object.values(value).every((field) => field !== undefined),
    '입력한 정보를 다시 확인해 주세요.',
  );

const memberChangesSchema = z.strictObject({
  nickname: z
    .string()
    .regex(/^[가-힣A-Za-z0-9]{2,10}$/, '닉네임은 한글·영문·숫자 2~10자입니다.')
    .optional(),
  profileMediaId: z.uuid('올린 사진을 다시 확인해 주세요.').optional(),
});

export const profileChangesSchema = memberChangesSchema.extend({ account: accountChangesSchema });

export type AccountChanges = z.infer<typeof accountChangesSchema>;
export type MemberChanges = z.infer<typeof memberChangesSchema>;
export type ProfileDraft = { name: string; phoneNumber: string; address: string; nickname: string };

export function changedProfile(draft: ProfileDraft, baseline: ProfileDraft) {
  const account: AccountChanges = {};
  if (normalizeAccountName(draft.name) !== normalizeAccountName(baseline.name))
    account.name = draft.name;
  if (draft.phoneNumber !== baseline.phoneNumber) account.phoneNumber = draft.phoneNumber;
  if (draft.address !== baseline.address) account.address = draft.address;
  return { account, ...(draft.nickname !== baseline.nickname ? { nickname: draft.nickname } : {}) };
}
