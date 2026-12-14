'use client';

import { useState } from 'react';
import Link from '@/components/ui/app-link';
import { useRouter } from 'next/navigation';
import { findPets } from '@/domains/find/domain/catalog';
import { BottomDrawer } from '@/components/molecules/bottom-drawer';
import { myPrimaryClass, mySecondaryClass } from '@/components/atoms/my-field';
import { withQuery } from '@/lib/query';

export function ReservationPetFilter({
  pathname,
  query,
  selected,
}: {
  pathname: string;
  query: Record<string, string>;
  selected: string[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState(selected);
  const chip =
    selected.length === 0
      ? '전체'
      : selected.length === 1
        ? selected[0]
        : `${selected[0]} 외 ${selected.length - 1}`;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setDraft(selected);
          setOpen(true);
        }}
        className="rounded-full bg-white px-3 py-1.5 text-xs font-bold text-[#4e3b3d]"
      >
        {chip}
      </button>
      <BottomDrawer open={open} title="반려동물 선택" onClose={() => setOpen(false)}>
        <button type="button" className={`${mySecondaryClass} mt-2`} onClick={() => setDraft([])}>
          전체선택
        </button>
        {findPets.map((pet) => (
          <button
            key={pet.id}
            type="button"
            aria-pressed={draft.includes(pet.name)}
            className={`${draft.includes(pet.name) ? myPrimaryClass : mySecondaryClass} mt-2`}
            onClick={() =>
              setDraft((current) =>
                current.includes(pet.name)
                  ? current.filter((name) => name !== pet.name)
                  : [...current, pet.name],
              )
            }
          >
            {pet.breed} {pet.name}
          </button>
        ))}
        <Link
          href="/my/pets"
          className={`${mySecondaryClass} mt-2 flex items-center justify-center`}
        >
          반려동물 관리
        </Link>
        <button
          type="button"
          className={`${myPrimaryClass} mt-2`}
          onClick={() => {
            router.push(withQuery(pathname, query, { pets: draft.join(',') }));
            setOpen(false);
          }}
        >
          확인
        </button>
      </BottomDrawer>
    </>
  );
}
