'use client';

import { useActionState, useState } from 'react';
import Link from 'next/link';
import { pets, type PetId } from '@/components/home/home-data';
import {
  shareConsultEmergencyLocation,
  submitConsultPrep,
} from '@/domains/consult/interface/actions';
import { initialConsultPrepState, type ConsultDraft } from '@/domains/consult/domain/model';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { ConsultSubmitButton } from '@/components/atoms/consult-submit-button';
import { BottomDrawer } from '@/components/molecules/bottom-drawer';
import {
  EmergencyMap,
  FullEmergencyMap,
  type MapPoint,
} from '@/components/molecules/emergency-map';
import { ConsultSelectField } from '@/components/molecules/consult-select-field';
import { ConsultNav } from '@/components/molecules/consult-nav';
import { PetCarousel } from '@/components/organisms/pet-carousel';
import { secondaryActionClass } from '@/components/ui/action-button';
import { Section } from '@/components/ui/section';
import { ScreenColumn, ScreenForm, ScreenScroll } from '@/components/ui/screen';
import { Text } from '@/components/ui/type';
import {
  emergencyDistanceKm,
  emergencyPhoneHref,
  formatEmergencyDistance,
  nearestEmergencyCenter,
  nearestEmergencyCenterByPoint,
  type EmergencyCenter,
} from '@/domains/consult/domain/emergencyCenter';
import {
  criteriaOptions,
  departments,
  methodOptions,
  symptomOptions,
} from '@/domains/consult/domain/catalog';
import { readDevicePosition, type DevicePosition } from '@/lib/devicePosition';

const emergencyActionClass =
  'flex h-14 w-full items-center justify-center rounded-2xl bg-[#b14040] text-[15px] leading-[22px] font-bold text-white';

const shareActionClass =
  'flex h-12 w-full items-center justify-center rounded-2xl bg-white text-[15px] leading-[22px] font-bold text-[#77565e] disabled:text-[#796a70]';

const methodButtonClass =
  'flex h-11 items-center justify-center rounded-xl bg-[#77565e] text-white transition-colors active:bg-[#684c53] disabled:bg-transparent disabled:text-[#cfc4c0] disabled:active:bg-transparent';

type DrawerName = '' | 'department' | 'criteria' | 'symptom';

export function ConsultPrepForm({ draft, notice }: { draft: ConsultDraft; notice: boolean }) {
  const [state, formAction] = useActionState(submitConsultPrep, initialConsultPrepState);
  const [petId, setPetId] = useState<PetId>(draft.petId);
  const [profileOpen, setProfileOpen] = useState(false);
  const [urgency, setUrgency] = useState(draft.urgency);
  const [department, setDepartment] = useState(draft.department);
  const [criteria, setCriteria] = useState(draft.criteria);
  const [symptoms, setSymptoms] = useState(draft.symptoms);
  const [drawer, setDrawer] = useState<DrawerName>('');
  const [center, setCenter] = useState<EmergencyCenter>(() =>
    nearestEmergencyCenter(draft.addressLine),
  );
  const [distanceLabel, setDistanceLabel] = useState('');
  const [userPoint, setUserPoint] = useState<MapPoint | null>(null);
  const [mapOpen, setMapOpen] = useState(false);
  const [shareState, setShareState] = useState<'' | 'sending' | 'sent' | 'blocked'>('');
  const [locationState, setLocationState] = useState<
    '' | 'searching' | DevicePosition['reason'] | 'found'
  >('');
  const ready = Boolean(department && criteria && symptoms);
  const pet = pets.find((item) => item.id === petId) ?? pets[0];
  const onDark = pet.id === 'nabi';

  function chooseEmergency() {
    setUrgency('emergency');
    setShareState('');
    void locate();
  }

  async function locate() {
    setLocationState('searching');
    const result = await readDevicePosition();
    if (!result.ok) {
      setLocationState(result.reason);
      return null;
    }
    const point = { lat: result.lat, lng: result.lng };
    const next = nearestEmergencyCenterByPoint(point.lat, point.lng);
    setUserPoint(point);
    setCenter(next);
    setDistanceLabel(formatEmergencyDistance(emergencyDistanceKm(next, point.lat, point.lng)));
    setLocationState('found');
    return point;
  }

  async function shareLocation() {
    if (!center.joined) {
      setShareState('blocked');
      return;
    }
    setShareState('sending');
    const point = userPoint ?? (await locate());
    if (!point) {
      setShareState('');
      return;
    }
    const result = await shareConsultEmergencyLocation({
      centerId: center.id,
      lat: point.lat,
      lng: point.lng,
    });
    setShareState(result.ok ? 'sent' : 'blocked');
  }

  return (
    <ScreenForm action={formAction} noValidate className="relative">
      <input type="hidden" name="petId" value={petId} />
      <input type="hidden" name="urgency" value={urgency} />
      <input type="hidden" name="department" value={department} />
      <input type="hidden" name="criteria" value={criteria} />
      <input type="hidden" name="symptoms" value={symptoms} />
      <input type="hidden" name="addressId" value={draft.addressId} />
      <input type="hidden" name="addressLabel" value={draft.addressLabel} />
      <input type="hidden" name="addressLine" value={draft.addressLine} />
      <input type="hidden" name="recentIds" value={draft.recentIds} />
      <ScreenColumn className="bg-[#faf6f2]">
        <div className={`${pet.background} transition-colors duration-300`}>
          <ConsultNav
            title="실시간 상담 매칭"
            className="bg-transparent"
            titleTone={onDark ? 'white' : 'ink'}
            back={
              <Link
                href="/"
                aria-label="뒤로가기"
                className="flex size-11 items-center justify-center"
              >
                <span className={onDark ? 'brightness-0 invert' : ''}>
                  <ConsultIcon name="icon-chevron-left.svg" />
                </span>
              </Link>
            }
          />
          <button
            type="submit"
            name="intent"
            value="open-address"
            className="flex w-full items-center gap-2 px-5 pb-3 text-left"
          >
            <span
              className={`flex size-[18px] shrink-0 items-center justify-center ${onDark ? 'brightness-0 invert' : ''}`}
            >
              <span className="origin-center scale-[0.82]">
                <ConsultIcon name="icon-pin.svg" alt="" />
              </span>
            </span>
            <Text
              as="span"
              size="caption"
              tone={onDark ? 'white' : 'ink'}
              className="min-w-0 flex-1 truncate"
            >
              {draft.addressLine}
            </Text>
            <span
              className={`flex size-4 items-center justify-center overflow-hidden ${onDark ? 'brightness-0 invert' : ''}`}
            >
              <span className="origin-center scale-[0.67]">
                <ConsultIcon name="icon-chevron-down.svg" />
              </span>
            </span>
          </button>
        </div>
        <PetCarousel
          mode="consult"
          expandLabel="펼치기"
          collapseLabel="접기"
          activeId={petId}
          collapsed={!profileOpen}
          onActiveChange={setPetId}
          onCollapse={() => setProfileOpen(false)}
          onExpand={() => setProfileOpen(true)}
          onVerticalScroll={() => {}}
        />
        <div className="px-5 pt-6">
          <div
            className="grid grid-cols-2 gap-1 rounded-[18px] bg-white p-1"
            role="group"
            aria-label="상담 유형"
          >
            <UrgencyButton
              label="일반"
              hint="수의사 매칭"
              selected={urgency === 'normal'}
              onSelect={() => {
                setUrgency('normal');
                setMapOpen(false);
              }}
              tone="primary"
            />
            <UrgencyButton
              label="응급"
              hint="가까운 병원"
              selected={urgency === 'emergency'}
              onSelect={chooseEmergency}
              tone="error"
            />
          </div>
        </div>
        {urgency === 'emergency' ? (
          <div className="flex min-h-0 flex-1 flex-col gap-2 px-5 pt-2 pb-2">
            <EmergencyMap
              lat={center.lat}
              lng={center.lng}
              name={center.name}
              user={userPoint}
              onOpen={() => setMapOpen(true)}
            />
            <div className="shrink-0">
              <Text size="caption" weight="bold" tone="danger">
                {center.joined ? '플랫폼 응급센터' : '가장 가까운 응급센터'}
              </Text>
              <Text size="body" weight="bold">
                {center.name}
              </Text>
              <Text size="caption" tone="muted">
                {center.line} · {center.phone}
              </Text>
              <Text size="caption" tone="danger">
                {locationMessage(locationState, distanceLabel)}
              </Text>
              {locationState === 'searching' || locationState === 'found' ? null : (
                <button
                  type="button"
                  onClick={() => void locate()}
                  className="mt-1 text-xs leading-[18px] font-bold text-[#77565e]"
                >
                  내 위치 다시 찾기
                </button>
              )}
              {shareState === 'sent' ? (
                <Text size="caption" tone="success">
                  {center.name}에 현재 위치를 전달했어요.
                </Text>
              ) : null}
              {shareState === 'blocked' ? (
                <Text size="caption" tone="danger">
                  플랫폼에 가입된 응급센터만 현재 위치를 받을 수 있어요.
                </Text>
              ) : null}
            </div>
          </div>
        ) : (
          <ScreenScroll className="gap-2 px-5 pt-2 pb-2">
            <Section as="div" tone="sheet" className="flex flex-col gap-2.5 p-3">
              <div className="flex gap-3">
                <ConsultSelectField
                  label="진료과목 *"
                  value={department}
                  placeholder="선택"
                  onOpen={() => setDrawer('department')}
                />
                <ConsultSelectField
                  label="추천 기준 *"
                  value={criteria}
                  placeholder="선택"
                  onOpen={() => setDrawer('criteria')}
                />
              </div>
              <ConsultSelectField
                label="증상 *"
                value={symptoms}
                placeholder="증상을 선택해주세요"
                onOpen={() => setDrawer('symptom')}
              />
            </Section>
            {state.fieldError ? (
              <Text size="caption" tone="danger">
                {state.fieldError}
              </Text>
            ) : null}
          </ScreenScroll>
        )}
        {urgency === 'emergency' ? (
          <div
            className={`relative z-10 w-full shrink-0 overflow-hidden rounded-t-[28px] shadow-[0_-12px_28px_-10px_rgba(42,36,34,0.38)] transition-colors duration-300 ${pet.background}`}
          >
            <div className="flex flex-col gap-2 px-5 pt-4 pb-5">
              <button
                type="button"
                onClick={shareLocation}
                disabled={shareState === 'sending' || shareState === 'sent'}
                className={shareActionClass}
              >
                {shareState === 'sending'
                  ? '위치 확인 중'
                  : shareState === 'sent'
                    ? '위치를 전달했어요'
                    : '내 위치 전달'}
              </button>
              <Link
                href={emergencyPhoneHref(center.phone)}
                aria-label={`${center.name} 전화 연결`}
                className={emergencyActionClass}
              >
                전화 연결
              </Link>
            </div>
          </div>
        ) : (
          <div className="relative z-10 w-full shrink-0 px-5 pt-2 pb-5">
            <div
              className="grid grid-cols-3 gap-1 rounded-2xl bg-white p-1"
              role="group"
              aria-label="상담 방식"
            >
              {methodOptions.map((option) => {
                const icon = <MethodGlyph name={option.icon} />;
                return (
                  <ConsultSubmitButton
                    key={option.id}
                    intent={`start:${option.id}`}
                    disabled={!ready}
                    pendingLabel={icon}
                    label={option.label}
                    className={methodButtonClass}
                  >
                    {icon}
                  </ConsultSubmitButton>
                );
              })}
            </div>
          </div>
        )}
      </ScreenColumn>
      <BottomDrawer open={drawer === 'department'} title="진료과목" onClose={() => setDrawer('')}>
        {departments.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => {
              setDepartment(item);
              setDrawer('');
            }}
            className={`mt-1 flex w-full rounded-md px-1.5 py-2.5 text-left ${item === department ? 'bg-[#f0e5e1]' : ''}`}
          >
            <Text as="span" tone={item === department ? 'brand' : 'ink'}>
              {item}
            </Text>
          </button>
        ))}
      </BottomDrawer>
      <BottomDrawer open={drawer === 'criteria'} title="추천 기준" onClose={() => setDrawer('')}>
        <ChoiceList
          options={[...criteriaOptions]}
          onPick={(value) => {
            setCriteria(value);
            setDrawer('');
          }}
        />
      </BottomDrawer>
      <BottomDrawer open={drawer === 'symptom'} title="증상 선택" onClose={() => setDrawer('')}>
        <ChoiceList
          options={[...symptomOptions]}
          onPick={(value) => {
            setSymptoms(value);
            setDrawer('');
          }}
        />
      </BottomDrawer>
      {notice ? (
        <Text
          className="consult-notice absolute inset-x-6 bottom-6 z-20 rounded-2xl bg-[#77565e] px-3.5 py-3.5 text-center"
          tone="white"
        >
          주소가 변경되었습니다.
        </Text>
      ) : null}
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

function locationMessage(
  state: '' | 'searching' | 'found' | DevicePosition['reason'],
  distance: string,
) {
  if (state === 'searching') {
    return '현재 위치를 찾고 있어요.';
  }
  if (state === 'found' && distance) {
    return `현재 위치에서 ${distance}`;
  }
  if (state === 'denied') {
    return '브라우저에서 위치 권한을 허용해 주세요.';
  }
  if (state === 'timeout') {
    return '위치를 받는 데 시간이 걸렸어요. 다시 찾아 주세요.';
  }
  if (state === 'unsupported') {
    return '이 브라우저에서는 현재 위치를 사용할 수 없어요.';
  }
  if (state === 'unavailable') {
    return '현재 위치를 받지 못했어요. 다시 찾아 주세요.';
  }
  return '설정한 주소에서 가장 가까워요.';
}

function ChoiceList({ options, onPick }: { options: string[]; onPick: (value: string) => void }) {
  return (
    <div className="flex flex-col gap-3">
      {options.map((label) => (
        <button
          key={label}
          type="button"
          onClick={() => onPick(label)}
          className={secondaryActionClass}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

function MethodGlyph({ name }: { name: (typeof methodOptions)[number]['icon'] }) {
  return (
    <span
      aria-hidden
      className="block size-[22px] bg-current"
      style={{
        WebkitMask: `url(/consult/${name}) center / contain no-repeat`,
        mask: `url(/consult/${name}) center / contain no-repeat`,
      }}
    />
  );
}

function UrgencyButton({
  label,
  hint,
  selected,
  onSelect,
  tone,
}: {
  label: string;
  hint: string;
  selected: boolean;
  onSelect: () => void;
  tone: 'primary' | 'error';
}) {
  const active = tone === 'error' ? 'bg-[#b14040] text-white' : 'bg-[#77565e] text-white';
  return (
    <button
      type="button"
      aria-pressed={selected}
      onClick={onSelect}
      className={`flex h-[52px] flex-col items-center justify-center rounded-[14px] ${selected ? active : 'text-[#796a70]'}`}
    >
      <span className="text-sm leading-5 font-bold">{label}</span>
      <span className={`text-[11px] leading-4 ${selected ? 'text-white/80' : 'text-[#a8989c]'}`}>
        {hint}
      </span>
    </button>
  );
}
