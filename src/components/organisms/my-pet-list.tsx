'use client';

import { useState, useTransition } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { type MyPet } from '@/domains/my/domain/catalog';
import { deleteMyPets } from '@/domains/my/interface/actions';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { myCardClass } from '@/components/atoms/my-field';
import { MyScreen } from '@/components/templates/my-screen';
import { Text } from '@/components/ui/type';

export function MyPetList({
  notice,
  pets,
  error = '',
}: {
  notice?: string;
  pets: MyPet[];
  error?: string;
}) {
  const router = useRouter();
  const [, startTransition] = useTransition();
  const [removed, setRemoved] = useState<string[]>([]);
  const [selecting, setSelecting] = useState(false);
  const [picked, setPicked] = useState<string[]>([]);
  const [confirm, setConfirm] = useState(false);
  const [actionError, setActionError] = useState('');
  const visible = pets.filter((pet) => !removed.includes(pet.id));
  const all = picked.length === visible.length && visible.length > 0;

  function toggle(id: string) {
    setPicked((current) =>
      current.includes(id) ? current.filter((item) => item !== id) : [...current, id],
    );
  }

  return (
    <MyScreen
      title="반려동물 관리"
      notice={notice === 'saved' ? '반려동물을 저장했습니다.' : undefined}
      footer={
        selecting ? undefined : (
          <Link
            href="/my/pets/new"
            className="flex h-14 items-center justify-center rounded-2xl bg-[#77565e] text-[15px] font-bold text-white"
          >
            추가
          </Link>
        )
      }
    >
      <div className="flex items-center justify-between">
        <button
          type="button"
          className="text-xs font-bold text-[#4e3b3d]"
          onClick={() => setSelecting((value) => !value)}
        >
          {selecting ? '완료' : '선택'}
        </button>
        {selecting ? (
          <button
            type="button"
            className="text-xs font-bold text-[#4e3b3d]"
            onClick={() => setPicked(all ? [] : visible.map((pet) => pet.id))}
          >
            전체선택
          </button>
        ) : null}
      </div>
      {error || actionError ? (
        <Text tone="muted" className="py-6 text-center">
          {actionError || error}
        </Text>
      ) : null}
      {visible.length === 0 && !error ? (
        <Text tone="muted" className="py-6 text-center">
          등록된 반려동물이 없습니다.
        </Text>
      ) : null}
      {visible.length > 0 ? (
        <div className={myCardClass}>
          {visible.map((pet) => (
            <div
              key={pet.id}
              className="flex items-center gap-3 border-b border-[#f3ebe7] p-3 last:border-b-0"
            >
              {selecting ? (
                <input
                  type="checkbox"
                  checked={picked.includes(pet.id)}
                  onChange={() => toggle(pet.id)}
                  aria-label={`${pet.name} 선택`}
                />
              ) : null}
              <span className="size-14 overflow-hidden rounded-2xl bg-[#efe4dc]">
                {pet.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={pet.photo} alt="" className="size-14 object-cover" />
                ) : null}
              </span>
              <Link href={`/my/pets/${pet.id}`} className="min-w-0 flex-1">
                <Text weight="bold">{pet.name}</Text>
                <Text size="caption" tone="muted">
                  {pet.species} · {pet.breed}
                </Text>
                <Text size="caption" tone="muted">
                  {[pet.gender, pet.age, pet.neutered, pet.weight].filter(Boolean).join(' · ')}
                </Text>
              </Link>
            </div>
          ))}
        </div>
      ) : null}
      {selecting && picked.length > 0 ? (
        <button
          type="button"
          className="text-sm font-bold text-[#b14040]"
          onClick={() => setConfirm(true)}
        >
          선택 삭제
        </button>
      ) : null}
      <MyConfirm
        open={confirm}
        title="선택한 반려동물을 삭제할까요?"
        confirmLabel="삭제"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          const ids = picked;
          startTransition(async () => {
            const result = await deleteMyPets(ids);
            setConfirm(false);
            if (!result.ok) {
              setActionError(result.message);
              return;
            }
            setRemoved((current) => [...current, ...ids]);
            setPicked([]);
            setSelecting(false);
            router.refresh();
          });
        }}
      />
    </MyScreen>
  );
}
