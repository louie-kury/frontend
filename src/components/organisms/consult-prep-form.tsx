'use client';

import { startTransition, useActionState, useState, useTransition } from 'react';
import Link from '@/components/ui/app-link';
import { ConsultPendingProvider } from '@/components/atoms/consult-pending';
import { pets as samplePets, type PetTheme } from '@/components/home/home-data';
import { myPrimaryClass } from '@/components/atoms/my-field';
import type { MyPet } from '@/domains/my/domain/catalog';
import { petRegisterHref } from '@/domains/my/domain/petReturn';
import { submitConsultPrep } from '@/domains/consult/interface/actions';
import { consultPrepView, type ConsultDraft } from '@/domains/consult/domain/model';
import { FullEmergencyMap } from '@/components/molecules/emergency-map';
import { ConsultEmergencyActions } from '@/components/molecules/consult-emergency-actions';
import { ConsultEmergencyPanel } from '@/components/molecules/consult-emergency-panel';
import { ConsultMethodPicker } from '@/components/molecules/consult-method-picker';
import { ConsultPrepFields } from '@/components/molecules/consult-prep-fields';
import { ConsultPrepHeader } from '@/components/molecules/consult-prep-header';
import { ConsultUrgencySwitch } from '@/components/molecules/consult-urgency-switch';
import { PetCarousel } from '@/components/organisms/pet-carousel';
import { ScreenColumn, ScreenForm, ScreenScroll } from '@/components/ui/screen';
import { Text } from '@/components/ui/type';
import {
  nearestEmergencyCenter,
  nearestEmergencyCenterByPoint,
} from '@/domains/consult/domain/emergencyCenter';
import { readDevicePosition } from '@/lib/devicePosition';

function petTheme(pet: MyPet): PetTheme {
  const cat = pet.species === '고양이';
  const sample = cat ? samplePets[2] : samplePets[0];
  const detail = [pet.breed, pet.age, pet.weight].filter(Boolean).join(' · ');
  return {
    ...sample,
    id: pet.id,
    name: pet.name,
    meta: [pet.name, detail].filter(Boolean).join(' · '),
    detail: detail || pet.species || '반려동물',
    greeting: [`오늘 ${pet.name}는`, '어떤 하루였나요?'],
    photo: pet.photo || sample.photo,
    photoAlt: `${pet.name} 프로필`,
    recentTitle: `${pet.name}의 최근 대화`,
  };
}

export function ConsultPrepForm({
  draft,
  notice,
  pets,
  signedOut,
  departments,
  symptomChoices,
}: {
  draft: ConsultDraft;
  notice: boolean;
  pets: MyPet[];
  signedOut: boolean;
  departments: string[];
  symptomChoices: string[];
}) {
  const [state, formAction, isPending] = useActionState(submitConsultPrep, consultPrepView(draft));
  const [profileOpen, setProfileOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [locating, startLocate] = useTransition();
  const [sharing, startShare] = useTransition();
  const themes = pets.map(petTheme);
  const pet = themes.find((item) => item.id === state.petId) ?? themes[0];
  const hasPet = Boolean(pet);
  const center =
    state.userLat != null && state.userLng != null
      ? nearestEmergencyCenterByPoint(state.userLat, state.userLng)
      : nearestEmergencyCenter(state.addressLine);
  const userPoint =
    state.userLat != null && state.userLng != null
      ? { lat: state.userLat, lng: state.userLng }
      : null;
  const [memo, setMemo] = useState(draft.symptoms);
  const symptomReady =
    symptomChoices.length === 0 ? memo.trim().length > 0 : Boolean(state.symptoms);
  const ready = symptomReady;
  const emergency = locating || state.urgency === 'emergency';

  function submitIntent(intent: string, fields?: Record<string, string>) {
    const data = new FormData();
    data.set('intent', intent);
    for (const [key, value] of Object.entries(fields ?? {})) {
      data.set(key, value);
    }
    startTransition(() => {
      formAction(data);
    });
  }

  function locate(intent: 'locate' | 'share-location') {
    const start = intent === 'share-location' ? startShare : startLocate;
    start(async () => {
      const result = await readDevicePosition();
      if (!result.ok) {
        submitIntent('locate-failed', { reason: result.reason });
        return;
      }
      submitIntent(intent, { lat: String(result.lat), lng: String(result.lng) });
    });
  }

  function shareLocation() {
    if (state.shareStatus === 'sent' || state.userLat == null || state.userLng == null) {
      if (state.shareStatus === 'sent') {
        return;
      }
      locate('share-location');
      return;
    }
    startShare(() => {
      submitIntent('share-location', {
        lat: String(state.userLat),
        lng: String(state.userLng),
      });
    });
  }

  return (
    <ScreenForm action={formAction} noValidate>
      <ConsultPendingProvider
        value={{ isPending: isPending || locating || sharing, pendingIntent: null }}
      >
        <ScreenColumn className="bg-[#faf6f2]">
          <ConsultPrepHeader
            background={pet?.background ?? 'bg-[#f3ebe7]'}
            onDark={pet?.background === 'bg-[#674b6b]'}
            addressLine={state.addressLine}
          />
          <ScreenScroll>
            {hasPet ? (
              <PetCarousel
                items={themes}
                mode="consult"
                expandLabel="펼치기"
                collapseLabel="접기"
                activeId={pet.id}
                collapsed={!profileOpen}
                onActiveChange={(id) => {
                  if (id !== state.petId) {
                    submitIntent(`set-pet:${id}`);
                  }
                }}
                onCollapse={() => setProfileOpen(false)}
                onExpand={() => setProfileOpen(true)}
                onVerticalScroll={() => {}}
              />
            ) : (
              <PetRegisterGuide signedOut={signedOut} />
            )}
            {hasPet && pet ? (
              <>
                <ConsultUrgencySwitch
                  urgency={emergency ? 'emergency' : state.urgency}
                  emergencyBusy={locating || isPending}
                  onNormal={() => setMapOpen(false)}
                  onEmergency={() => locate('locate')}
                />
                {emergency ? (
                  <ConsultEmergencyPanel
                    center={center}
                    userPoint={userPoint}
                    locationState={locating ? 'searching' : state.locationStatus}
                    distanceLabel={state.distanceLabel}
                    shareState={sharing ? 'sending' : state.shareStatus}
                    onOpenMap={() => setMapOpen(true)}
                    onLocate={() => locate('locate')}
                  />
                ) : (
                  <ConsultPrepFields
                    department={state.department}
                    criteria={state.criteria}
                    symptoms={state.symptoms}
                    departments={departments}
                    symptomChoices={symptomChoices}
                    memo={memo}
                    fieldError={state.fieldError}
                    onDepartment={(value) => submitIntent(`set-department:${value}`)}
                    onCriteria={(value) => submitIntent(`set-criteria:${value}`)}
                    onSymptom={(value) => submitIntent(`set-symptoms:${value}`)}
                    onMemo={setMemo}
                  />
                )}
              </>
            ) : null}
          </ScreenScroll>
          {hasPet && pet ? (
            emergency ? (
              <ConsultEmergencyActions
                background={pet.background}
                centerName={center.name}
                phone={center.phone}
                shareState={sharing ? 'sending' : state.shareStatus}
                busy={isPending || locating}
                onShare={shareLocation}
              />
            ) : (
              <ConsultMethodPicker ready={ready} />
            )
          ) : null}
        </ScreenColumn>
        {notice ? (
          <Text
            className="consult-notice absolute inset-x-6 bottom-6 z-20 rounded-2xl bg-[#4e3b3d] px-3.5 py-3.5 text-center"
            tone="white"
          >
            주소가 변경되었습니다.
          </Text>
        ) : null}
      </ConsultPendingProvider>
      {mapOpen ? (
        <FullEmergencyMap
          lat={center.lat}
          lng={center.lng}
          name={center.name}
          user={userPoint}
          onClose={() => setMapOpen(false)}
        />
      ) : null}
    </ScreenForm>
  );
}

function PetRegisterGuide({ signedOut }: { signedOut: boolean }) {
  return (
    <div className="mx-5 mt-4 rounded-[22px] border border-[#e6d8d2] bg-white px-5 py-6 text-center">
      <Text weight="bold">
        {signedOut ? '로그인 후 반려동물을 등록해 주세요.' : '등록된 반려동물이 없습니다.'}
      </Text>
      <Text size="caption" tone="muted" className="mt-2">
        {signedOut
          ? '상담은 내가 등록한 반려동물로 진행합니다.'
          : '상담을 시작하려면 반려동물을 먼저 등록해 주세요.'}
      </Text>
      <Link
        href={signedOut ? '/login?callbackUrl=%2Fconsult' : petRegisterHref('/consult')}
        className={`${myPrimaryClass} mt-4`}
      >
        {signedOut ? '로그인' : '반려동물 등록'}
      </Link>
    </div>
  );
}
