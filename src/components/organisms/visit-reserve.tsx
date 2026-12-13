'use client';

import { useState } from 'react';
import {
  findHospital,
  findPets,
  findVet,
  visitSubjects,
  visitSymptoms,
  visitTimes,
  closedTimes,
} from '@/domains/find/domain/catalog';
import { requestVisit } from '@/domains/find/interface/actions';
import { BottomDrawer } from '@/components/molecules/bottom-drawer';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { BoardScreen } from '@/components/templates/board-screen';
import { myPrimaryClass, mySecondaryClass } from '@/components/atoms/my-field';
import { ScreenForm } from '@/components/ui/screen';
import { Text } from '@/components/ui/type';

const days = Array.from({ length: 31 }, (_, index) => index + 1);

export function VisitReserve({
  hospitalId,
  vetId,
  error,
}: {
  hospitalId?: string;
  vetId?: string;
  error?: string;
}) {
  const hospital = findHospital(hospitalId ?? 'on');
  const vet = vetId ? findVet(vetId) : undefined;
  const [day, setDay] = useState('4');
  const [time, setTime] = useState('');
  const [subject, setSubject] = useState('');
  const [symptoms, setSymptoms] = useState<string[]>([]);
  const [memo, setMemo] = useState('');
  const [pet, setPet] = useState('choco');
  const [picker, setPicker] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const ready = Boolean(day && time && subject && pet);
  const back = `/find/reserve?hospital=${hospital?.id ?? ''}&vet=${vet?.id ?? ''}`;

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
        <section className="flex flex-col gap-2">
          <Text weight="bold">희망 내원 일자</Text>
          <Text size="caption" tone="muted">
            내원을 희망하는 날짜와 시간을 선택해주세요.
          </Text>
          <Text size="caption" weight="bold">
            2027.10
          </Text>
          <div className="grid grid-cols-7 gap-1 text-center text-[11px] text-[#8d7266]">
            {['일', '월', '화', '수', '목', '금', '토'].map((label) => (
              <span key={label}>{label}</span>
            ))}
            {days.map((item) => (
              <button
                key={item}
                type="button"
                aria-pressed={day === String(item)}
                onClick={() => setDay(String(item))}
                className={`h-8 rounded-lg text-xs font-bold ${day === String(item) ? 'bg-[#4e3b3d] text-white' : 'bg-white text-[#4e3b3d]'}`}
              >
                {item}
              </button>
            ))}
          </div>
          <Text size="caption" tone="muted">
            병원에서 승인 시 내원이 확정됩니다. 현 시간 기준 30분 전 예약은 불가능합니다.
          </Text>
          <div className="grid grid-cols-4 gap-2">
            {visitTimes.map((item) => {
              const closed = closedTimes.includes(item);
              return (
                <button
                  key={item}
                  type="button"
                  disabled={closed}
                  aria-pressed={time === item}
                  onClick={() => setTime(item)}
                  className={`h-10 rounded-xl text-xs font-bold ${time === item ? 'bg-[#4e3b3d] text-white' : 'bg-white text-[#4e3b3d]'} disabled:text-[#cfc4c0]`}
                >
                  {item}
                </button>
              );
            })}
          </div>
        </section>
        <section className="flex flex-col gap-1 rounded-xl border border-[#e6d8d2] bg-white p-4">
          <Text weight="bold">{hospital?.name}</Text>
          <Text size="caption">주소 {hospital?.address}</Text>
          {vet ? (
            <Text size="caption">
              {vet.name} · {vet.tags[0]} · {vet.field}
            </Text>
          ) : (
            <Text size="caption" tone="muted">
              선택된 수의사가 없습니다. 병원에서 수의사를 배정합니다.
            </Text>
          )}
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
          <div className="flex gap-2">
            {findPets.map((item) => (
              <button
                key={item.id}
                type="button"
                aria-pressed={pet === item.id}
                onClick={() => setPet(item.id)}
                className={`rounded-xl px-3 py-2 text-xs font-bold ${pet === item.id ? 'bg-[#4e3b3d] text-white' : 'bg-white text-[#4e3b3d]'}`}
              >
                {item.name}
              </button>
            ))}
          </div>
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
