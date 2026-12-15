'use client';

import { useState, useTransition } from 'react';
import Link from '@/components/ui/app-link';
import { useRouter } from 'next/navigation';
import { type MyPet } from '@/domains/my/domain/catalog';
import { petRegisterHref } from '@/domains/my/domain/petReturn';
import { deleteMyPets } from '@/domains/my/interface/actions';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { PetIcon } from '@/components/atoms/pet-icon';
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
      lead="아이를 눌러 상세를 보고, 아래 추가로 새로 등록합니다."
      notice={
        notice === 'saved'
          ? '반려동물을 저장했습니다.'
          : notice === 'saved-photo'
            ? '반려동물은 저장했습니다. 사진 연결은 아직 지원되지 않아 사진은 저장되지 않았습니다.'
            : undefined
      }
      footer={
        selecting ? undefined : (
          <Link
            href={petRegisterHref('/my/pets')}
            className="flex h-14 items-center justify-center rounded-2xl bg-[#77565e] text-[15px] font-bold text-white"
          >
            추가
          </Link>
        )
      }
    >
      <div className="flex items-center justify-between rounded-2xl bg-white px-4 py-3">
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
      {actionError || (error && visible.length > 0) ? (
        <Text tone="muted" className="py-6 text-center">
          {actionError || error}
        </Text>
      ) : null}
      {visible.length === 0 ? (
        <div className="flex flex-col items-center rounded-[22px] bg-white px-5 py-10 text-center shadow-[0_2px_8px_-4px_rgba(78,59,61,0.18)]">
          <span className="flex size-16 items-center justify-center rounded-full bg-[#f3ebe7]">
            <PetIcon name="paw" className="size-8" />
          </span>
          <Text weight="bold" className="mt-4">
            등록된 반려동물이 없습니다.
          </Text>
          <Text size="caption" tone="muted" className="mt-1">
            아래 추가로 첫 아이를 등록해 주세요.
          </Text>
        </div>
      ) : null}
      {visible.length > 0 ? (
        <ul className="flex flex-col gap-3">
          {visible.map((pet) => (
            <li
              key={pet.id}
              className="flex items-center gap-3 rounded-[22px] bg-white p-3 shadow-[0_2px_8px_-4px_rgba(78,59,61,0.18)]"
            >
              {selecting ? (
                <input
                  type="checkbox"
                  checked={picked.includes(pet.id)}
                  onChange={() => toggle(pet.id)}
                  aria-label={`${pet.name} 선택`}
                  className="size-5 accent-[#4e3b3d]"
                />
              ) : null}
              <span className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-[#f3ebe7]">
                {pet.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={pet.photo} alt="" className="size-16 object-cover" />
                ) : (
                  <PetIcon name="paw" className="size-7" />
                )}
              </span>
              <Link href={`/my/pets/${pet.id}`} className="min-w-0 flex-1">
                <Text weight="bold">{pet.name}</Text>
                <Text size="caption" tone="muted" className="mt-0.5">
                  {[pet.species, pet.breed].filter(Boolean).join(' · ')}
                </Text>
                <Text size="caption" tone="muted">
                  {[pet.gender, pet.age, pet.neutered, pet.weight].filter(Boolean).join(' · ')}
                </Text>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      {selecting && picked.length > 0 ? (
        <button
          type="button"
          className="flex h-14 items-center justify-center rounded-2xl bg-[#b14040] text-[15px] font-bold text-white"
          onClick={() => setConfirm(true)}
        >
          {picked.length}마리 삭제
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
