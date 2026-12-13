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
};

export async function saveProfileChanges(
  accounts: AccountPort,
  members: MemberPort,
  session: ApiSession,
  input: unknown,
): Promise<ProfileSaveResult> {
  const parsed = profileChangesSchema.safeParse(input);
  if (!parsed.success) return { ok: false, message: parsed.error.issues[0].message };
  const changes = parsed.data;
  const result: ProfileSaveResult = { ok: true, message: '변경된 정보가 없습니다.' };
  if (Object.keys(changes.account).length) {
    const saved = await accounts.updateAccount(session, changes.account);
    if (!saved.ok)
      return {
        ok: false,
        message: `계정 정보 저장 실패: ${saved.message} 닉네임은 변경하지 않았습니다.`,
      };
    result.account = saved.account;
  }
  if (changes.nickname !== undefined) {
    const saved = await members.updateNickname(session, changes.nickname);
    if (!saved.ok)
      return {
        ...result,
        ok: false,
        message: `${result.account ? '계정 정보는 저장했습니다. ' : ''}닉네임 저장 실패: ${saved.message}`,
      };
    result.profile = saved.profile;
  }
  if (result.account || result.profile) result.message = '변경한 정보를 저장했습니다.';
  return result;
}
