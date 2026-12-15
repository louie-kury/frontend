'use client';

import { useMemo, useState } from 'react';
import Link from '@/components/ui/app-link';
import {
  dateKey,
  findHospital,
  findVet,
  firstBookableDate,
  hospitalDayHours,
  hospitalSlots,
  visitSubjects,
  visitSymptoms,
  type FindHospital,
} from '@/domains/find/domain/catalog';
import { HospitalPlace } from '@/components/molecules/hospital-place';
import { requestVisit } from '@/domains/find/interface/actions';
import type { MyPet } from '@/domains/my/domain/catalog';
import { petRegisterHref } from '@/domains/my/domain/petReturn';
import { BottomDrawer } from '@/components/molecules/bottom-drawer';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { BoardScreen } from '@/components/templates/board-screen';
import { myPrimaryClass, mySecondaryClass } from '@/components/atoms/my-field';
import { ScreenForm } from '@/components/ui/screen';
import { Text } from '@/components/ui/type';

const weekLabels = ['일', '월', '화', '수', '목', '금', '토'];

function monthCells(year: number, month: number) {
  const first = new Date(year, month, 1).getDay();
  const count = new Date(year, month + 1, 0).getDate();
  const cells: Array<number | null> = Array.from({ length: first }, () => null);
  for (let day = 1; day <= count; day += 1) cells.push(day);
  return cells;
}

function parseKey(value: string) {
  const [year, month, day] = value.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function reservePath(hospitalId?: string, vetId?: string) {
  const params = new URLSearchParams();
  if (hospitalId) params.set('hospital', hospitalId);
  if (vetId) params.set('vet', vetId);
  const query = params.toString();
  return query ? `/find/reserve?${query}` : '/find/reserve';
}

function PetChoices({
  signedOut,
  message,
  returnTo,
}: {
  signedOut: boolean;
  message: string;
  returnTo: string;
}) {
  const href = signedOut
    ? `/login?callbackUrl=${encodeURIComponent(returnTo)}`
    : petRegisterHref(returnTo);
  return (
    <div className="flex flex-col gap-2 rounded-xl border border-[#e6d8d2] bg-white p-4">
      <Text size="caption" tone={message && !signedOut ? 'danger' : 'muted'}>
        {message ||
          (signedOut ? '로그인하면 내 반려동물을 불러옵니다.' : '등록된 반려동물이 없습니다.')}
      </Text>
      {message && !signedOut ? null : (
        <Link href={href} className={myPrimaryClass}>
          {signedOut ? '로그인' : '반려동물 등록'}
        </Link>
      )}
    </div>
  );
}

export function VisitReserve({
  hospitalId,
  vetId,
  error,
  pets,
  signedOut,
  petMessage,
}: {
  hospitalId?: string;
  vetId?: string;
  error?: string;
  pets: MyPet[];
  signedOut: boolean;
  petMessage: string;
}) {
  const hospital = findHospital(hospitalId ?? 'on');
  const vet = vetId ? findVet(vetId) : undefined;
  const now = useMemo(() => new Date(), []);
  const initialDate = hospital ? firstBookableDate(hospital, now) : now;
  const [day, setDay] = useState(dateKey(initialDate));
  const [cursor, setCursor] = useState({
    year: initialDate.getFullYear(),
    month: initialDate.getMonth(),
  });
  const [time, setTime] = useState('');
  const [subject, setSubject] = useState('');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [memo, setMemo] = useState('');
  const [pet, setPet] = useState(pets[0]?.id ?? '');
  const [picker, setPicker] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const ready = Boolean(day && time && subject && pet);
  const back = reservePath(hospital?.id, vet?.id);

  return (
    <BoardScreen
      title="내원 진료 예약"
      backHref={vet ? `/find/vets/${vet.id}` : `/find/hospitals/${hospital?.id ?? ''}`}
      footer={
        <button
          type="button"
          className={myPrimaryClass}
          disabled={!ready}
          onClick={() => setConfirm(true)}
        >
          신청하기
        </button>
      }
    >
      <ScreenForm id="visit-form" action={requestVisit} className="gap-4">
        <input type="hidden" name="back" value={back} />
        <input type="hidden" name="hospital" value={hospital?.id ?? ''} />
        <input type="hidden" name="vet" value={vet?.id ?? ''} />
        <input type="hidden" name="day" value={day} />
        <input type="hidden" name="time" value={time} />
        <input type="hidden" name="subject" value={subject} />
        <input type="hidden" name="symptoms" value={symptoms.join(',')} />
        <input type="hidden" name="pet" value={pet} />
        <VisitCalendar
          hospital={hospital}
          now={now}
          day={day}
          cursor={cursor}
          time={time}
          onCursor={setCursor}
          onDay={(value) => {
            setDay(value);
            setTime('');
          }}
          onTime={setTime}
        />
        <section className="flex flex-col gap-3">
          {hospital ? <HospitalPlace hospital={hospital} /> : null}
          <div className="flex flex-col gap-1 rounded-xl border border-[#e6d8d2] bg-white p-4">
            <Text weight="bold">{hospital?.name}</Text>
            <Text size="caption">진료 {hospital?.hours}</Text>
            <Text size="caption" tone="muted">
              {hospital?.closed}
            </Text>
            {vet ? (
              <Text size="caption">
                {vet.name} · {vet.tags[0]} · {vet.field}
              </Text>
            ) : (
              <Text size="caption" tone="muted">
                선택된 수의사가 없습니다. 병원에서 수의사를 배정합니다.
              </Text>
            )}
          </div>
        </section>
        <section className="flex flex-col gap-2">
          <Text weight="bold">* 진료과목</Text>
          <button
            type="button"
            onClick={() => setPicker(true)}
            className="h-14 rounded-xl border border-[#e6d8d2] bg-white px-3.5 text-left text-base"
          >
            {subject || '선택'}
          </button>
          <Text weight="bold">* 증상 선택</Text>
          <Text size="caption" tone="muted">
            중복선택 가능
          </Text>
          <div className="flex flex-wrap gap-2">
            {visitSymptoms.map((item) => {
              const on = symptoms.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  aria-pressed={on}
                  onClick={() =>
                    setSymptoms((current) =>
                      on ? current.filter((value) => value !== item) : [...current, item],
                    )
                  }
                  className={`rounded-full px-3 py-1.5 text-xs font-bold ${on ? 'bg-[#4e3b3d] text-white' : 'bg-white text-[#8d7266]'}`}
                >
                  {item}
                </button>
              );
            })}
          </div>
          <label className="flex flex-col gap-1">
            <span className="text-sm font-bold">증상 메모</span>
            <textarea
              name="memo"
              value={memo}
              maxLength={50}
              onChange={(event) => setMemo(event.target.value)}
              placeholder="아이의 상태를 간단하게 작성해주세요."
              className="min-h-24 rounded-xl border border-[#e6d8d2] bg-white p-3 text-sm"
            />
            <Text size="caption" tone="muted">
              {memo.length} / 50
            </Text>
          </label>
        </section>
        <section className="flex flex-col gap-2">
          <Text weight="bold">* 반려동물 선택</Text>
          {pets.length ? (
            <div className="flex flex-wrap gap-2">
              {pets.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={pet === item.id}
                  onClick={() => setPet(item.id)}
                  className={`rounded-xl px-3 py-2 text-xs font-bold ${pet === item.id ? 'bg-[#4e3b3d] text-white' : 'bg-white text-[#4e3b3d]'}`}
                >
                  {item.name}
                  {item.breed ? ` · ${item.breed}` : ''}
                </button>
              ))}
            </div>
          ) : (
            <PetChoices signedOut={signedOut} message={petMessage} returnTo={back} />
          )}
        </section>
        {error ? (
          <Text size="caption" tone="danger">
            날짜, 시간, 진료과목, 반려동물을 선택해 주세요.
          </Text>
        ) : null}
        <button type="submit" className="hidden" />
      </ScreenForm>
      <BottomDrawer open={picker} title="진료과목" onClose={() => setPicker(false)}>
        {visitSubjects.map((item) => (
          <button
            key={item}
            type="button"
            className={`${mySecondaryClass} mt-2`}
            onClick={() => {
              setSubject(item);
              setPicker(false);
            }}
          >
            {item}
          </button>
        ))}
      </BottomDrawer>
      <MyConfirm
        open={confirm}
        title="예약하시겠습니까?"
        body="병원 승인 시 예약이 확정됩니다."
        confirmLabel="예약"
        cancelLabel="닫기"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          document.querySelector<HTMLButtonElement>('#visit-form button[type="submit"]')?.click();
        }}
      />
    </BoardScreen>
  );
}

function VisitCalendar({
  hospital,
  now,
  day,
  cursor,
  time,
  onCursor,
  onDay,
  onTime,
}: {
  hospital?: FindHospital;
  now: Date;
  day: string;
  cursor: { year: number; month: number };
  time: string;
  onCursor: (value: { year: number; month: number }) => void;
  onDay: (value: string) => void;
  onTime: (value: string) => void;
}) {
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const selected = parseKey(day);
  const hours = hospital ? hospitalDayHours(hospital, selected) : null;
  const slots = hospital ? hospitalSlots(hospital, selected, now) : [];
  const cells = monthCells(cursor.year, cursor.month);
  const earliest = new Date(today.getFullYear(), today.getMonth(), 1);
  const latest = new Date(today.getFullYear(), today.getMonth() + 3, 1);
  const cursorDate = new Date(cursor.year, cursor.month, 1);
  const canPrev = cursorDate > earliest;
  const canNext = cursorDate < latest;

  function shift(amount: number) {
    const next = new Date(cursor.year, cursor.month + amount, 1);
    onCursor({ year: next.getFullYear(), month: next.getMonth() });
  }

  return (
    <section className="flex flex-col gap-2">
      <Text weight="bold">희망 내원 일자</Text>
      <Text size="caption" tone="muted">
        이 병원의 진료일과 진료 시간만 선택할 수 있습니다. 현재 시각 기준 30분 이내는 예약할 수
        없습니다.
      </Text>
      <div className="flex items-center justify-between">
        <button
          type="button"
          aria-label="이전 달"
          disabled={!canPrev}
          onClick={() => shift(-1)}
          className="h-9 rounded-lg bg-white px-3 text-sm font-bold text-[#4e3b3d] disabled:text-[#cfc4c0]"
        >
          이전
        </button>
        <Text size="caption" weight="bold">
          {cursor.year}.{String(cursor.month + 1).padStart(2, '0')}
        </Text>
        <button
          type="button"
          aria-label="다음 달"
          disabled={!canNext}
          onClick={() => shift(1)}
          className="h-9 rounded-lg bg-white px-3 text-sm font-bold text-[#4e3b3d] disabled:text-[#cfc4c0]"
        >
          다음
        </button>
      </div>
      <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-[#8d7266]">
        {weekLabels.map((label) => (
          <span key={label}>{label}</span>
        ))}
        {cells.map((item, index) => {
          if (!item || !hospital) return <span key={`empty-${index}`} />;
          const date = new Date(cursor.year, cursor.month, item);
          const key = dateKey(date);
          const past = date < today;
          const closed = !hospitalDayHours(hospital, date);
          const bookable = hospitalSlots(hospital, date, now).some((slot) => !slot.disabled);
          const disabled = past || closed || !bookable;
          const selectedDay = day === key;
          return (
            <button
              key={key}
              type="button"
              disabled={disabled}
              aria-pressed={selectedDay}
              onClick={() => onDay(key)}
              className={`h-8 rounded-lg text-xs font-bold ${selectedDay ? 'bg-[#4e3b3d] text-white' : 'bg-white text-[#4e3b3d]'} disabled:bg-transparent disabled:text-[#cfc4c0]`}
            >
              {item}
            </button>
          );
        })}
      </div>
      <Text size="caption" weight="bold">
        선택 {selected.getFullYear()}.{String(selected.getMonth() + 1).padStart(2, '0')}.
        {String(selected.getDate()).padStart(2, '0')} {weekLabels[selected.getDay()]}
      </Text>
      {hours ? (
        <Text size="caption" tone="muted">
          선택일 진료 {hours.open} ~ {hours.close}
          {hours.breakStart && hours.breakEnd
            ? ` · 휴게 ${hours.breakStart} ~ ${hours.breakEnd}`
            : ''}
        </Text>
      ) : (
        <Text size="caption" tone="danger">
          선택한 날짜는 이 병원 휴진일입니다.
        </Text>
      )}
      <div className="grid grid-cols-4 gap-2">
        {slots.map((item) => (
          <button
            key={item.time}
            type="button"
            disabled={item.disabled}
            aria-pressed={time === item.time}
            onClick={() => onTime(item.time)}
            className={`h-10 rounded-xl text-xs font-bold ${time === item.time ? 'bg-[#4e3b3d] text-white' : 'bg-white text-[#4e3b3d]'} disabled:text-[#cfc4c0]`}
          >
            {item.time}
          </button>
        ))}
      </div>
    </section>
  );
}
