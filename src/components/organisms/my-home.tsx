import type { ReactNode } from 'react';
import Link from '@/components/ui/app-link';
import { ChevronRight } from 'lucide-react';
import { myPrimaryClass } from '@/components/atoms/my-field';
import { MyAvatar } from '@/components/molecules/my-avatar';
import { MyMenuGroup, MyMenuLink } from '@/components/molecules/my-menu-link';
import { MyScreen } from '@/components/templates/my-screen';
import { myMenuGroups, myPointBalance, type MyPet } from '@/domains/my/domain/catalog';
import { petRegisterHref } from '@/domains/my/domain/petReturn';
import { Text } from '@/components/ui/type';

export function MyHome({
  name,
  logout,
  nickname = '',
  profileImageUrl,
  pets = [],
  petError = '',
}: {
  name?: string;
  logout?: ReactNode;
  nickname?: string;
  profileImageUrl?: string;
  pets?: MyPet[];
  petError?: string;
}) {
  return (
    <MyScreen title="마이페이지" backHref="/">
      {name ? (
        <section className="overflow-hidden rounded-[24px] border border-[#eadfd9] bg-white">
          <Link href="/my/profile" className="flex items-center gap-3 p-4">
            <MyAvatar name={name} size={64} imageUrl={profileImageUrl} />
            <span className="min-w-0 flex-1">
              <span className="block truncate text-lg leading-7 font-bold text-[#352c32]">
                {name}
              </span>
              <span className="mt-0.5 block truncate text-xs leading-[18px] text-[#8d7266]">
                {nickname || '닉네임을 설정해 주세요'}
              </span>
            </span>
            <span className="flex size-8 items-center justify-center rounded-full bg-[#f7f1ee] text-[#77565e]">
              <ChevronRight size={16} aria-hidden />
            </span>
          </Link>
          <Link
            href="/my/points"
            className="flex items-center justify-between bg-[#f7f1ee] px-4 py-3.5"
          >
            <span>
              <Text as="span" size="caption" tone="muted" className="block">
                보유 포인트
              </Text>
              <Text as="span" size="caption" tone="brand" className="mt-0.5 block">
                충전·사용 내역
              </Text>
            </span>
            <Text as="span" weight="bold" tone="brand">
              {myPointBalance}
            </Text>
          </Link>
        </section>
      ) : (
        <section className="flex flex-col gap-3 rounded-[24px] border border-[#eadfd9] bg-white p-5">
          <p className="text-lg leading-7 font-bold text-[#352c32]">
            로그인하고 내 기록을 모아보세요
          </p>
          <Text size="caption" tone="muted">
            반려동물, 상담, 예약, 포인트를 한곳에서 확인할 수 있어요.
          </Text>
          <Link href="/login" className={myPrimaryClass}>
            로그인
          </Link>
        </section>
      )}
      {name ? (
        <section className="flex flex-col gap-3">
          <div className="flex items-center justify-between px-1">
            <Text weight="bold">{pets.length > 0 ? `반려동물 ${pets.length}` : '반려동물'}</Text>
            <Link href="/my/pets" className="text-xs font-bold text-[#77565e]">
              전체
            </Link>
          </div>
          {petError && pets.length > 0 ? (
            <Text size="caption" tone="muted" className="px-1">
              {petError}
            </Text>
          ) : null}
          <div className="flex scrollbar-none gap-3 overflow-x-auto">
            {pets.map((pet) => (
              <Link
                key={pet.id}
                href={`/my/pets/${pet.id}`}
                className="flex w-[72px] shrink-0 flex-col items-center gap-1.5"
              >
                <span className="size-16 overflow-hidden rounded-full bg-[#efe4dc] ring-4 ring-white">
                  {pet.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={pet.photo} alt="" className="size-16 object-cover" />
                  ) : null}
                </span>
                <Text
                  as="span"
                  size="caption"
                  weight="medium"
                  className="w-full truncate text-center"
                >
                  {pet.name}
                </Text>
              </Link>
            ))}
            <Link
              href={petRegisterHref('/my')}
              className="flex w-[72px] shrink-0 flex-col items-center gap-1.5"
            >
              <span className="flex size-16 items-center justify-center rounded-full border border-dashed border-[#d9c9c3] bg-white text-2xl text-[#77565e]">
                +
              </span>
              <Text as="span" size="caption" tone="muted">
                추가
              </Text>
            </Link>
          </div>
        </section>
      ) : null}
      {myMenuGroups.map((group) => (
        <MyMenuGroup key={group.title} title={group.title}>
          {group.items.map((item) => (
            <MyMenuLink key={item.href} href={item.href} label={item.label} hint={item.hint} />
          ))}
        </MyMenuGroup>
      ))}
      {logout}
    </MyScreen>
  );
}
