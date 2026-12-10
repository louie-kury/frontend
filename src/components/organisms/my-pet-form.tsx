'use client';

import { useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { savePet } from '@/domains/my/interface/actions';
import { petGenders, petNeuters, petSpecies, type MyPet } from '@/domains/my/domain/catalog';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import {
  myInputClass,
  myLabelClass,
  myPrimaryClass,
  mySecondaryClass,
} from '@/components/atoms/my-field';
import { BottomDrawer } from '@/components/molecules/bottom-drawer';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { MyScreen } from '@/components/templates/my-screen';
import { ScreenForm } from '@/components/ui/screen';
import { Text } from '@/components/ui/type';

export function MyPetForm({ pet, error }: { pet?: MyPet; error?: string }) {
  const router = useRouter();
  const [name, setName] = useState(pet?.name ?? '');
  const [species, setSpecies] = useState(pet?.species ?? '');
  const [gender, setGender] = useState(
    pet?.gender === '남' || pet?.gender === '여' ? pet.gender : '',
  );
  const [neutered, setNeutered] = useState(
    pet?.neutered === '완료' || pet?.neutered === '진행' || pet?.neutered === '안 함'
      ? pet.neutered
      : '',
  );
  const [breed, setBreed] = useState(pet?.breed ?? '');
  const [birth, setBirth] = useState(pet?.birth ?? '');
  const [unknownBirth, setUnknownBirth] = useState(Boolean(pet) && !pet?.birth);
  const [age, setAge] = useState(pet?.age.replace('세', '') ?? '');
  const [weight, setWeight] = useState(pet?.weight.replace('kg', '') ?? '');
  const [primary, setPrimary] = useState(pet?.id === 'choco');
  const [drawer, setDrawer] = useState<'' | 'species' | 'gender' | 'neuter'>('');
  const [confirm, setConfirm] = useState(false);
  const [leave, setLeave] = useState(false);
  const dirty = name !== (pet?.name ?? '') || breed !== (pet?.breed ?? '');
  const nameOk = /^[\p{Script=Hangul}a-zA-Z0-9]{2,8}$/u.test(name);
  const breedOk = breed.trim().length > 0 && !/[^\p{Script=Hangul}a-zA-Z0-9\s]/u.test(breed);
  const ready =
    nameOk &&
    Boolean(species && gender && neutered && breedOk && age && weight && (unknownBirth || birth));
  const back = pet ? `/my/pets/${pet.id}` : '/my/pets/new';

  return (
    <MyScreen
      title={pet ? '반려동물 수정' : '반려동물 등록'}
      back={
        <button
          type="button"
          aria-label="뒤로가기"
          className="flex size-11 items-center justify-center"
          onClick={() => (dirty ? setLeave(true) : router.push('/my/pets'))}
        >
          <ConsultIcon name="icon-chevron-left.svg" />
        </button>
      }
      footer={
        <button
          type="button"
          className={myPrimaryClass}
          disabled={!ready}
          onClick={() => setConfirm(true)}
        >
          {pet ? '수정' : '등록'}
        </button>
      }
    >
      <ScreenForm id="pet-form" action={savePet} className="gap-3">
        <input type="hidden" name="id" value={pet?.id ?? ''} />
        <input type="hidden" name="back" value={back} />
        <input type="hidden" name="species" value={species} />
        <input type="hidden" name="gender" value={gender} />
        <input type="hidden" name="neutered" value={neutered} />
        <input type="hidden" name="primary" value={primary ? 'yes' : ''} />
        <Field label="반려동물 명">
          <input
            name="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            className={myInputClass}
            placeholder="2~8글자, 한글·영문·숫자"
          />
        </Field>
        {!nameOk && name ? (
          <Text size="caption" tone="danger">
            2~8글자, 한글·영문·숫자만 입력해주세요.
          </Text>
        ) : null}
        <Choice label="종" value={species} onOpen={() => setDrawer('species')} />
        <Choice label="성별" value={gender} onOpen={() => setDrawer('gender')} />
        <Choice label="중성화 여부" value={neutered} onOpen={() => setDrawer('neuter')} />
        <Field label="품종">
          <input
            name="breed"
            value={breed}
            onChange={(event) => setBreed(event.target.value)}
            className={myInputClass}
          />
        </Field>
        {breed && !breedOk ? (
          <Text size="caption" tone="danger">
            특수기호는 사용할 수 없습니다.
          </Text>
        ) : null}
        <Field label="생년월일">
          <input
            name="birth"
            value={unknownBirth ? '' : birth}
            disabled={unknownBirth}
            onChange={(event) => setBirth(event.target.value)}
            placeholder="YYYY-MM-DD"
            className={myInputClass}
          />
        </Field>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={unknownBirth}
            onChange={(event) => setUnknownBirth(event.target.checked)}
          />
          <Text as="span" size="caption">
            모름
          </Text>
        </label>
        <div className="grid grid-cols-2 gap-2">
          <Field label="나이">
            <input
              name="age"
              value={age}
              onChange={(event) => setAge(event.target.value)}
              className={myInputClass}
              placeholder="세"
            />
          </Field>
          <Field label="몸무게">
            <input
              name="weight"
              value={weight}
              onChange={(event) => setWeight(event.target.value)}
              className={myInputClass}
              placeholder="kg"
            />
          </Field>
        </div>
        <label className="flex items-center gap-2">
          <input
            type="checkbox"
            checked={primary}
            onChange={(event) => setPrimary(event.target.checked)}
          />
          <Text as="span" size="caption">
            대표 반려동물로 지정
          </Text>
        </label>
        {error ? (
          <Text size="caption" tone="danger">
            {error === 'species'
              ? '서버에 종 목록 API가 없어 새 반려동물은 등록되지 않습니다.'
              : error === 'name'
                ? '이름은 2~8글자, 한글·영문·숫자만 입력해 주세요.'
                : error === 'failed'
                  ? '반려동물을 저장하지 못했습니다.'
                  : '필수 항목을 확인해 주세요.'}
          </Text>
        ) : null}
        <button type="submit" className="hidden" />
      </ScreenForm>
      <BottomDrawer open={drawer === 'species'} title="종" onClose={() => setDrawer('')}>
        {petSpecies.map((item) => (
          <button
            key={item}
            type="button"
            className={mySecondaryClass}
            onClick={() => {
              setSpecies(item);
              setDrawer('');
            }}
          >
            {item}
          </button>
        ))}
      </BottomDrawer>
      <BottomDrawer open={drawer === 'gender'} title="성별" onClose={() => setDrawer('')}>
        {petGenders.map((item) => (
          <button
            key={item}
            type="button"
            className={`${mySecondaryClass} mt-2`}
            onClick={() => {
              setGender(item);
              setDrawer('');
            }}
          >
            {item}
          </button>
        ))}
      </BottomDrawer>
      <BottomDrawer open={drawer === 'neuter'} title="중성화 여부" onClose={() => setDrawer('')}>
        {petNeuters.map((item) => (
          <button
            key={item}
            type="button"
            className={`${mySecondaryClass} mt-2`}
            onClick={() => {
              setNeutered(item);
              setDrawer('');
            }}
          >
            {item}
          </button>
        ))}
      </BottomDrawer>
      <MyConfirm
        open={confirm}
        title="저장하시겠습니까?"
        confirmLabel="확인"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          document.querySelector<HTMLButtonElement>('#pet-form button[type="submit"]')?.click();
        }}
      />
      <MyConfirm
        open={leave}
        title="나가시겠습니까?"
        body="수정중인 내용이 있습니다. 저장하지 않고 나가게 될 경우 수정된 내용은 저장되지 않습니다."
        confirmLabel="확인"
        onCancel={() => setLeave(false)}
        onConfirm={() => router.push('/my/pets')}
      />
    </MyScreen>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className={myLabelClass}>{label}</span>
      {children}
    </label>
  );
}

function Choice({ label, value, onOpen }: { label: string; value: string; onOpen: () => void }) {
  return (
    <div className="flex flex-col gap-1">
      <span className={myLabelClass}>{label}</span>
      <button
        type="button"
        onClick={onOpen}
        className={`${myInputClass} text-left ${value ? '' : 'text-[#8d7266]'}`}
      >
        {value || '선택'}
      </button>
    </div>
  );
}
