import Link from '@/components/ui/app-link';
import { myProfile } from '@/domains/my/domain/catalog';
import type { AccountSnapshot, ProfileSnapshot } from '@/domains/my/application/port';
import { myCardClass, myPrimaryClass } from '@/components/atoms/my-field';
import { MyAvatar } from '@/components/molecules/my-avatar';
import { MyScreen } from '@/components/templates/my-screen';
import { Text } from '@/components/ui/type';

export function MyProfileView({
  notice,
  profile,
  error = '',
  account,
  accountError = '',
}: {
  notice?: string;
  profile: ProfileSnapshot | null;
  error?: string;
  account: AccountSnapshot | null;
  accountError?: string;
}) {
  if (!profile && !account) {
    return (
      <MyScreen title="내 정보" lead="계정에 연결된 프로필이 없습니다.">
        <Text tone="muted">{error || '등록된 프로필이 없습니다.'}</Text>
        {accountError ? <Text tone="danger">{accountError}</Text> : null}
      </MyScreen>
    );
  }
  return (
    <MyScreen
      title="내 정보"
      lead="이름과 연락처는 계정 정보이고, 닉네임은 다른 사람에게 보입니다."
      notice={notice === 'saved' ? '변경한 정보를 저장했습니다.' : undefined}
    >
      {profile ? (
        <div className="flex flex-col items-center gap-2 rounded-[22px] border border-[#eadfd9] bg-white px-5 py-6">
          <MyAvatar name={profile.nickname} size={96} imageUrl={profile.profileImageUrl} />
          <Text weight="bold" className="text-lg leading-7">
            {profile.nickname}
          </Text>
          {profile.statusMessage ? (
            <Text size="caption" tone="muted">
              {profile.statusMessage}
            </Text>
          ) : null}
        </div>
      ) : (
        <Text tone="muted">{error || '등록된 프로필이 없습니다.'}</Text>
      )}
      <div className={myCardClass}>
        <Row label="성명" value={account ? account.name : '조회 불가'} />
        <Row label="닉네임" value={profile?.nickname ?? '조회 불가'} />
        <Row
          label="연락처"
          value={account ? account.phoneNumber?.trim() || '미등록' : '조회 불가'}
        />
        <Row label="주소" value={account ? account.address?.trim() || '미등록' : '조회 불가'} />
        <Row label="이메일" value={account ? account.email : '조회 불가'} />
        <Row label="프로필 공개" value={myProfile.profilePublic ? '공개' : '비공개'} />
      </div>
      {accountError ? <Text tone="danger">{accountError}</Text> : null}
      <Link href="/my/profile/edit" className={myPrimaryClass}>
        수정
      </Link>
    </MyScreen>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[#f3ebe7] px-4 py-3.5 last:border-b-0">
      <Text size="caption" tone="muted" className="shrink-0">
        {label}
      </Text>
      <Text weight="medium" className="text-right">
        {value}
      </Text>
    </div>
  );
}
