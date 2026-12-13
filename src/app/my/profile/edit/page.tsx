import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { MyProfileForm } from '@/components/organisms/my-profile-form';
import { loadMyAccountPage, loadMyProfilePage } from '@/domains/my/interface/actions';

export default function EditProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
      <EditProfileLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function EditProfileLoader({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const query = await searchParams;
  const [profile, account] = await Promise.all([loadMyProfilePage(), loadMyAccountPage()]);
  return (
    <MyGate>
      <MyProfileForm
        error={query.error}
        nickname={profile.profile?.nickname ?? ''}
        profileImageUrl={profile.profile?.profileImageUrl}
        profileMediaId={profile.profile?.profileMediaId}
        account={account.account}
        message={[profile.message, account.message].filter(Boolean).join(' ')}
      />
    </MyGate>
  );
}
