'use client';

import { startTransition, useActionState, useState, useTransition } from 'react';
import { ConsultPendingProvider } from '@/components/atoms/consult-pending';
import { pets } from '@/components/home/home-data';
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
import { ScreenColumn, ScreenForm } from '@/components/ui/screen';
import { Text } from '@/components/ui/type';
import {
  nearestEmergencyCenter,
  nearestEmergencyCenterByPoint,
} from '@/domains/consult/domain/emergencyCenter';
import { readDevicePosition } from '@/lib/devicePosition';

export function ConsultPrepForm({ draft, notice }: { draft: ConsultDraft; notice: boolean }) {
  const [state, formAction, isPending] = useActionState(submitConsultPrep, consultPrepView(draft));
  const [profileOpen, setProfileOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);
  const [locating, startLocate] = useTransition();
  const [sharing, startShare] = useTransition();
  const pet = pets.find((item) => item.id === state.petId) ?? pets[0];
  const center =
    state.userLat != null && state.userLng != null
      ? nearestEmergencyCenterByPoint(state.userLat, state.userLng)
      : nearestEmergencyCenter(state.addressLine);
  const userPoint =
    state.userLat != null && state.userLng != null
      ? { lat: state.userLat, lng: state.userLng }
      : null;
  const ready = Boolean(state.department && state.criteria && state.symptoms);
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
    <ScreenForm action={formAction} noValidate className="relative">
      <ConsultPendingProvider
        value={{ isPending: isPending || locating || sharing, pendingIntent: null }}
      >
        <ScreenColumn className="bg-[#faf6f2]">
          <ConsultPrepHeader
            background={pet.background}
            onDark={pet.id === 'nabi'}
            addressLine={state.addressLine}
          />
          <PetCarousel
            mode="consult"
            expandLabel="펼치기"
            collapseLabel="접기"
            activeId={state.petId}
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
              fieldError={state.fieldError}
              onDepartment={(value) => submitIntent(`set-department:${value}`)}
              onCriteria={(value) => submitIntent(`set-criteria:${value}`)}
              onSymptom={(value) => submitIntent(`set-symptoms:${value}`)}
            />
          )}
          {emergency ? (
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
          )}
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
