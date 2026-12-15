'use client';

import { useActionState, useRef, useState, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import { savePet } from '@/domains/my/interface/actions';
import type { PetVaccination, VaccineNameOption } from '@/domains/my/application/port';
import {
  petGenders,
  petNeuters,
  type MyPet,
  type PetBreedOption,
  type PetSpeciesOption,
} from '@/domains/my/domain/catalog';
import { PetVaccinationPanel } from '@/components/organisms/pet-vaccination-panel';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { myInputClass, myLabelClass } from '@/components/atoms/my-field';
import { BottomDrawer } from '@/components/molecules/bottom-drawer';
import { PetPhotoField } from '@/components/molecules/pet-photo-field';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { MyScreen } from '@/components/templates/my-screen';
import { Text } from '@/components/ui/type';

export function MyPetForm({
  pet,
  error,
  returnTo,
  speciesOptions,
  breeds,
  vaccinations,
}: {
  pet?: MyPet;
  error?: string;
  returnTo?: string;
  speciesOptions: PetSpeciesOption[];
  breeds: PetBreedOption[];
  vaccinations?: {
    vaccines: VaccineNameOption[];
    records: PetVaccination[];
    message: string;
  };
}) {
  const router = useRouter();
  const registration = useRef<{ input: string; key: string } | null>(null);
  const [saveError, submitPet, saving] = useActionState<string, FormData>(
    async (_previous, data) => {
      if (!pet) {
        const input = JSON.stringify(Array.from(data.entries()));
        if (registration.current?.input !== input) {
          registration.current = { input, key: crypto.randomUUID() };
        }
        data.set('requestKey', registration.current.key);
      }
      return savePet(data);
    },
    '',
  );
  const initialSpecies =
    speciesOptions.find((item) => item.id === pet?.speciesId) ??
    speciesOptions.find((item) => item.label === pet?.species || item.name === pet?.species);
  const initialBreed =
    breeds.find((item) => item.id === pet?.breedId) ??
    breeds.find((item) => item.name === pet?.breed && item.speciesId === initialSpecies?.id);
  const [name, setName] = useState(pet?.name ?? '');
  const [speciesId, setSpeciesId] = useState(initialSpecies?.id ?? '');
  const [gender, setGender] = useState(
    pet?.gender === '남' || pet?.gender === '여' ? pet.gender : '',
  );
  const [neutered, setNeutered] = useState(
    pet?.neutered === '완료' || pet?.neutered === '진행' || pet?.neutered === '안 함'
      ? pet.neutered
      : '',
  );
  const [breedId, setBreedId] = useState(initialBreed?.id ?? '');
  const [birth, setBirth] = useState(pet?.birth ?? '');
  const [unknownBirth, setUnknownBirth] = useState(Boolean(pet) && !pet?.birth);
  const [age, setAge] = useState(pet?.age.replace('세', '') ?? '');
  const [weight, setWeight] = useState(pet?.weight.replace('kg', '') ?? '');
  const [primary, setPrimary] = useState(pet?.id === 'choco');
  const [mediaId, setMediaId] = useState(pet?.mediaId ?? '');
  const [preview, setPreview] = useState(pet?.photo ?? '');
  const [uploading, setUploading] = useState(false);
  const [drawer, setDrawer] = useState<'' | 'species' | 'gender' | 'neuter' | 'breed'>('');
  const [confirm, setConfirm] = useState(false);
  const [leave, setLeave] = useState(false);
  const species = speciesOptions.find((item) => item.id === speciesId)?.label ?? '';
  const breed = breeds.find((item) => item.id === breedId)?.name ?? '';
  const breedChoices = breeds.filter((item) => item.speciesId === speciesId);
  const dirty =
    name !== (pet?.name ?? '') ||
    speciesId !== (initialSpecies?.id ?? '') ||
    breedId !== (initialBreed?.id ?? '') ||
    mediaId !== (pet?.mediaId ?? '');
  const nameOk = /^[\p{Script=Hangul}a-zA-Z0-9]{2,8}$/u.test(name);
  const basicOk = nameOk && Boolean(speciesId && gender && breedId);
  const ready = basicOk && Boolean(neutered && age && weight && (unknownBirth || birth));
  const [step, setStep] = useState(0);
  const topRef = useRef<HTMLDivElement>(null);
  const back = pet ? `/my/pets/${pet.id}` : '/my/pets/new';
  const leaveTo = returnTo || '/my/pets';
  const stepTitles = ['사진', '기본 정보', '건강'] as const;

  function showStep(next: number) {
    setStep(next);
    topRef.current?.scrollIntoView({ block: 'start' });
  }

  return (
    <MyScreen
      title={pet ? '반려동물 수정' : '반려동물 등록'}
      lead="사진, 기본 정보, 건강 순서로 입력합니다."
      back={
        <button
          type="button"
          aria-label="뒤로가기"
          className="flex size-11 items-center justify-center"
          onClick={() => (dirty ? setLeave(true) : router.push(leaveTo))}
        >
          <ConsultIcon name="icon-chevron-left.svg" />
        </button>
      }
      footer={
        <div className="flex items-center gap-4">
          {step > 0 ? (
            <button
              type="button"
              className="h-12 shrink-0 bg-transparent px-1 text-[15px] font-medium text-[#8d7266]"
              onClick={() => showStep(step - 1)}
            >
              이전
            </button>
          ) : null}
          <button
            type="button"
            className="flex h-12 flex-1 items-center justify-center rounded-2xl border-0 bg-[#4e3b3d] text-[15px] leading-[22px] font-bold text-white disabled:bg-[#efe4dc] disabled:text-[#8d7266]"
            disabled={saving || uploading || (step === 1 ? !basicOk : step === 2 ? !ready : false)}
            onClick={() => (step < 2 ? showStep(step + 1) : setConfirm(true))}
          >
            {step < 2 ? '다음' : pet ? '수정' : '등록'}
          </button>
        </div>
      }
    >
      <form id="pet-form" action={submitPet} className="flex flex-col gap-4">
        <div ref={topRef} className="flex flex-col gap-2">
          <div className="h-1 overflow-hidden rounded-full bg-[#e6d8d2]" aria-hidden="true">
            <div
              className="h-full rounded-full bg-[#4e3b3d] transition-[width] duration-300"
              style={{ width: `${((step + 1) / 3) * 100}%` }}
            />
          </div>
          <p className="text-sm leading-5 text-[#8d7266]">
            <span className="font-medium text-[#4e3b3d]">{step + 1}</span>
            /3 · {stepTitles[step]}
          </p>
        </div>
        <div className={step === 0 ? 'flex flex-col gap-4' : 'hidden'}>
          <PetPhotoField
            preview={preview}
            onUploading={setUploading}
            onChange={(next) => {
              setMediaId(next.mediaId);
              setPreview(next.preview);
            }}
          />
          <button
            type="button"
            aria-pressed={primary}
            onClick={() => setPrimary((value) => !value)}
            className="flex items-center justify-between rounded-[22px] bg-white px-4 py-4 text-left shadow-[0_2px_8px_-4px_rgba(78,59,61,0.18)]"
          >
            <span>
              <span className="block text-sm font-bold text-[#4e3b3d]">대표 반려동물</span>
              <Text as="span" size="caption" tone="muted" className="mt-1 block">
                홈에서 이 아이를 먼저 보여 줍니다.
              </Text>
            </span>
            <span
              className={`h-6 w-11 rounded-full p-0.5 ${primary ? 'bg-[#4e3b3d]' : 'bg-[#e6d8d2]'}`}
            >
              <span
                className={`block size-5 rounded-full bg-white transition ${primary ? 'translate-x-5' : ''}`}
              />
            </span>
          </button>
        </div>
        {mediaId !== (pet?.mediaId ?? '') ? (
          <input type="hidden" name="profileMediaId" value={mediaId} />
        ) : null}
        <input type="hidden" name="id" value={pet?.id ?? ''} />
        <input type="hidden" name="back" value={back} />
        {returnTo ? <input type="hidden" name="returnTo" value={returnTo} /> : null}
        <input type="hidden" name="speciesId" value={speciesId} />
        <input type="hidden" name="breedId" value={breedId} />
        <input type="hidden" name="gender" value={gender} />
        <input type="hidden" name="neutered" value={neutered} />
        <input type="hidden" name="primary" value={primary ? 'yes' : ''} />
        <div className={step === 1 ? 'block' : 'hidden'}>
          <Section title="기본 정보">
            <Field label="이름">
              <input
                name="name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                className={myInputClass}
                placeholder="한글·영문·숫자 2~8자"
              />
            </Field>
            {!nameOk && name ? (
              <Text size="caption" tone="danger">
                2~8글자, 한글·영문·숫자만 입력해 주세요.
              </Text>
            ) : null}
            <Choice label="종" value={species} onOpen={() => setDrawer('species')} />
            <Choice label="품종" value={breed} onOpen={() => setDrawer('breed')} />
            <Choice label="성별" value={gender} onOpen={() => setDrawer('gender')} />
          </Section>
        </div>
        <div className={step === 2 ? 'flex flex-col gap-4' : 'hidden'}>
          <Section title="건강">
            <Choice label="중성화" value={neutered} onOpen={() => setDrawer('neuter')} />
            <Field label="생년월일">
              <div className="flex gap-2">
                <input
                  name="birth"
                  value={unknownBirth ? '' : birth}
                  disabled={unknownBirth}
                  onChange={(event) => setBirth(event.target.value)}
                  placeholder="YYYY-MM-DD"
                  className={`${myInputClass} disabled:bg-[#f7e7db] disabled:text-[#8d7266]`}
                />
                <button
                  type="button"
                  aria-pressed={unknownBirth}
                  onClick={() => setUnknownBirth((value) => !value)}
                  className={`h-14 shrink-0 rounded-2xl border-0 px-4 text-base font-medium ${
                    unknownBirth ? 'bg-[#f6d1ab] text-[#4e3b3d]' : 'bg-[#f7e7db] text-[#4e3b3d]'
                  }`}
                >
                  모름
                </button>
              </div>
            </Field>
            <div className="grid grid-cols-2 gap-2">
              <Field label="나이">
                <UnitInput name="age" value={age} unit="세" onChange={setAge} />
              </Field>
              <Field label="몸무게">
                <UnitInput name="weight" value={weight} unit="kg" onChange={setWeight} />
              </Field>
            </div>
            {pet && vaccinations ? (
              <PetVaccinationPanel
                petId={pet.id}
                vaccines={vaccinations.vaccines}
                records={vaccinations.records}
                message={vaccinations.message}
              />
            ) : (
              <Text size="caption" tone="muted">
                반려동물을 저장한 뒤 예방접종을 등록할 수 있습니다.
              </Text>
            )}
          </Section>
        </div>
        {saveError || error ? (
          <Text size="caption" tone="danger" className="rounded-2xl bg-[#f8ece8] px-3.5 py-3">
            {saveError ||
              (error === 'catalog'
                ? '종과 품종 목록을 불러오지 못했습니다.'
                : error === 'name'
                  ? '이름은 2~8글자, 한글·영문·숫자만 입력해 주세요.'
                  : error === 'failed'
                    ? '반려동물을 저장하지 못했습니다.'
                    : '필수 항목을 확인해 주세요.')}
          </Text>
        ) : null}
        <button type="submit" className="hidden" />
      </form>
      <BottomDrawer open={drawer === 'species'} title="종" onClose={() => setDrawer('')}>
        <div className="flex flex-col gap-2">
          {speciesOptions.map((item) => (
            <DrawerOption
              key={item.id}
              selected={item.id === speciesId}
              onClick={() => {
                setSpeciesId(item.id);
                setBreedId((current) =>
                  breeds.some((option) => option.id === current && option.speciesId === item.id)
                    ? current
                    : '',
                );
                setDrawer('');
              }}
            >
              {item.label}
            </DrawerOption>
          ))}
        </div>
      </BottomDrawer>
      <BottomDrawer open={drawer === 'gender'} title="성별" onClose={() => setDrawer('')}>
        <div className="flex flex-col gap-2">
          {petGenders.map((item) => (
            <DrawerOption
              key={item}
              selected={item === gender}
              onClick={() => {
                setGender(item);
                setDrawer('');
              }}
            >
              {item}
            </DrawerOption>
          ))}
        </div>
      </BottomDrawer>
      <BottomDrawer open={drawer === 'breed'} title="품종" onClose={() => setDrawer('')}>
        {speciesId ? (
          <div className="flex flex-col gap-2">
            {breedChoices.map((item) => (
              <DrawerOption
                key={item.id}
                selected={item.id === breedId}
                onClick={() => {
                  setBreedId(item.id);
                  setDrawer('');
                }}
              >
                {item.name}
              </DrawerOption>
            ))}
          </div>
        ) : (
          <Text size="caption" tone="muted">
            종을 먼저 선택해 주세요.
          </Text>
        )}
      </BottomDrawer>
      <BottomDrawer open={drawer === 'neuter'} title="중성화" onClose={() => setDrawer('')}>
        <div className="flex flex-col gap-2">
          {petNeuters.map((item) => (
            <DrawerOption
              key={item}
              selected={item === neutered}
              onClick={() => {
                setNeutered(item);
                setDrawer('');
              }}
            >
              {item}
            </DrawerOption>
          ))}
        </div>
      </BottomDrawer>
      <MyConfirm
        open={confirm}
        title="저장하시겠습니까?"
        confirmLabel="확인"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          setConfirm(false);
          document.querySelector<HTMLButtonElement>('#pet-form button[type="submit"]')?.click();
        }}
      />
      <MyConfirm
        open={leave}
        title="나가시겠습니까?"
        body="수정중인 내용이 있습니다. 저장하지 않고 나가게 될 경우 수정된 내용은 저장되지 않습니다."
        confirmLabel="확인"
        onCancel={() => setLeave(false)}
        onConfirm={() => router.push(leaveTo)}
      />
    </MyScreen>
  );
}

const sectionClass =
  'flex flex-col gap-3 rounded-[22px] bg-white p-4 shadow-[0_2px_8px_-4px_rgba(78,59,61,0.18)]';

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={sectionClass}>
      <h2 className="text-sm font-bold text-[#4e3b3d]">{title}</h2>
      {children}
    </section>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className={myLabelClass}>{label}</span>
      {children}
    </label>
  );
}

function UnitInput({
  name,
  value,
  unit,
  onChange,
}: {
  name: string;
  value: string;
  unit: string;
  onChange: (value: string) => void;
}) {
  return (
    <span className="relative block">
      <input
        name={name}
        value={value}
        inputMode="decimal"
        onChange={(event) => onChange(event.target.value)}
        className={`${myInputClass} pr-12`}
        placeholder="0"
      />
      <span className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-sm text-[#8d7266]">
        {unit}
      </span>
    </span>
  );
}

function Choice({ label, value, onOpen }: { label: string; value: string; onOpen: () => void }) {
  return (
    <div className="flex flex-col gap-1.5">
      <span className={myLabelClass}>{label}</span>
      <button
        type="button"
        onClick={onOpen}
        className="flex min-h-14 w-full items-center justify-between rounded-2xl border-0 bg-[#f7e7db] px-3.5 text-left text-base"
      >
        <span className={value ? 'text-[#352c32]' : 'text-[#8d7266]'}>{value || '선택'}</span>
        <ConsultIcon name="icon-chevron-right.svg" alt="" />
      </button>
    </div>
  );
}

function DrawerOption({
  selected,
  onClick,
  children,
}: {
  selected: boolean;
  onClick: () => void;
  children: ReactNode;
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onClick}
      className={`flex h-12 w-full items-center justify-between rounded-2xl border-0 px-4 text-left text-base font-medium ${
        selected ? 'bg-[#f6d1ab] text-[#4e3b3d]' : 'bg-[#f7e7db] text-[#4e3b3d]'
      }`}
    >
      {children}
      {selected ? <span aria-hidden="true">✓</span> : null}
    </button>
  );
}
