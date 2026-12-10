import Link from 'next/link';
import { myProfile } from '@/domains/my/domain/catalog';
import type { ProfileSnapshot } from '@/domains/my/application/port';
import { myCardClass, myPrimaryClass } from '@/components/atoms/my-field';
import { MyAvatar } from '@/components/molecules/my-avatar';
import { MyScreen } from '@/components/templates/my-screen';
import { Text } from '@/components/ui/type';

export function MyProfileView({
  notice,
  profile,
  error = '',
}: {
  notice?: string;
  profile: ProfileSnapshot | null;
  error?: string;
}) {
  if (!profile) {
    return (
      <MyScreen title="내 정보">
        <Text tone="muted">{error || '등록된 프로필이 없습니다.'}</Text>
      </MyScreen>
    );
  }
  const kept = myProfile;
  return (
    <MyScreen title="내 정보" notice={notice === 'saved' ? '닉네임을 저장했습니다.' : undefined}>
      <div className="flex flex-col items-center gap-2 py-2">
        <MyAvatar name={profile.nickname} size={96} />
        <Text weight="bold" className="text-lg leading-7">
          {profile.nickname}
        </Text>
        {profile.statusMessage ? (
          <Text size="caption" tone="muted">
            {profile.statusMessage}
          </Text>
        ) : null}
      </div>
      <div className={myCardClass}>
        <Row label="성명" value={kept.name} />
        <Row label="닉네임" value={profile.nickname} />
        <Row label="연락처" value={kept.phone} />
        <Row label="주소" value={`${kept.zip} ${kept.address} ${kept.detail}`} />
        <Row label="이메일" value={`${kept.emailLocal}@${kept.emailDomain}`} />
        <Row label="프로필 공개" value={kept.profilePublic ? '공개' : '비공개'} />
      </div>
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
