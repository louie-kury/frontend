import type {
  AccountPort,
  AccountSnapshot,
  MemberPort,
  ProfileSnapshot,
} from '@/domains/my/application/port';
import { profileChangesSchema } from '@/domains/my/domain/profileChanges';
import type { ApiSession } from '@/lib/apiSession';

export type ProfileSaveResult = {
  ok: boolean;
  message: string;
  account?: AccountSnapshot;
  profile?: ProfileSnapshot;
  profileOutcomeUnknown?: boolean;
};

export async function saveProfileChanges(
  accounts: AccountPort,
  members: MemberPort,
  session: ApiSession,
  input: unknown,
): Promise<ProfileSaveResult> {
  const parsed = profileChangesSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const { account, ...memberChanges } = parsed.data;
  const memberFields = memberChanges.profileMediaId ? '프로필 정보' : '닉네임';
  const result: ProfileSaveResult = { ok: true, message: '변경된 정보가 없습니다.' };
  if (Object.keys(account).length) {
    const saved = await accounts.updateAccount(session, account);
    if (!saved.ok)
      return {
        ok: false,
        message: `계정 정보 저장 실패: ${saved.message} ${memberChanges.profileMediaId ? '프로필 정보는' : '닉네임은'} 변경하지 않았습니다.`,
      };
    result.account = saved.account;
  }
  if (memberChanges.nickname !== undefined || memberChanges.profileMediaId !== undefined) {
    const saved = await members.updateProfile(session, memberChanges);
    if (!saved.ok) {
      if (memberChanges.profileMediaId && saved.outcomeUnknown) {
        const current = await members.readProfile(session).catch(() => null);
        const profile = current?.ok ? (current.profile ?? undefined) : undefined;
        if (profile?.profileMediaId === memberChanges.profileMediaId) {
          return { ...result, ok: true, profile, message: '변경한 정보를 저장했습니다.' };
        }
        return {
          ...result,
          ok: false,
          profile,
          profileOutcomeUnknown: true,
          message: `${result.account ? '계정 정보는 저장했습니다. ' : ''}사진 저장 결과를 확인할 수 없습니다. 내 정보를 다시 확인해 주세요.`,
        };
      }
      return {
        ...result,
        ok: false,
        message: `${result.account ? '계정 정보는 저장했습니다. ' : ''}${memberFields} 저장 실패: ${saved.message}`,
      };
    }
    result.profile = saved.profile;
  }
  if (result.account || result.profile) result.message = '변경한 정보를 저장했습니다.';
  return result;
}
