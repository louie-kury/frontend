import { Suspense } from 'react';
import { MyGate } from '@/components/molecules/my-gate';
import { MyProfileView } from '@/components/organisms/my-profile-view';
import { loadMyAccountPage, loadMyProfilePage } from '@/domains/my/interface/actions';

export default function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  return (
    <Suspense fallback={<div className="h-full bg-[#faf6f2]" />}>
      <ProfileLoader searchParams={searchParams} />
    </Suspense>
  );
}

async function ProfileLoader({ searchParams }: { searchParams: Promise<{ notice?: string }> }) {
  const query = await searchParams;
  const [profile, account] = await Promise.all([loadMyProfilePage(), loadMyAccountPage()]);
  return (
    <MyGate>
      <MyProfileView
        notice={query.notice}
        profile={profile.profile}
        error={profile.message}
        account={account.account}
        accountError={account.message}
      />
    </MyGate>
  );
}
