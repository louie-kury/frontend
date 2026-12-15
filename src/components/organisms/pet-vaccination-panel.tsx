'use client';

import { useRef, useState, useTransition } from 'react';
import { savePetVaccination } from '@/domains/my/interface/actions';
import type { PetVaccination, VaccineNameOption } from '@/domains/my/application/port';
import { myInputClass, myLabelClass } from '@/components/atoms/my-field';
import { Text } from '@/components/ui/type';

export function PetVaccinationPanel({
  petId,
  vaccines,
  records,
  message,
}: {
  petId: string;
  vaccines: VaccineNameOption[];
  records: PetVaccination[];
  message: string;
}) {
  const formRef = useRef<HTMLDivElement>(null);
  const requestKey = useRef('');
  const requestPayload = useRef('');
  const [shown, setShown] = useState(records);
  const [notice, setNotice] = useState('');
  const [saved, setSaved] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [pending, startTransition] = useTransition();

  function register() {
    const root = formRef.current;
    if (!root) return;
    const data = new FormData();
    data.set('petId', petId);
    for (const name of [
      'vaccineNameId',
      'vaccinatedOn',
      'nextVaccinationOn',
      'hospitalName',
      'memo',
    ]) {
      const field = root.querySelector<HTMLInputElement | HTMLSelectElement>(`[name="${name}"]`);
      data.set(name, field?.value ?? '');
    }
    const payload = JSON.stringify(Array.from(data.entries()));
    if (requestPayload.current !== payload) {
      requestPayload.current = payload;
      requestKey.current = crypto.randomUUID();
    }
    data.set('requestKey', requestKey.current);
    startTransition(async () => {
      const result = await savePetVaccination(data);
      setNotice(result.message);
      setSaved(result.ok);
      if (result.ok) {
        setShown(result.records);
        setFormKey((value) => value + 1);
        requestPayload.current = '';
      }
    });
  }

  return (
    <div className="flex flex-col gap-3 border-t border-[#f3d7c4] pt-3">
      <h3 className="text-sm font-bold text-[#4e3b3d]">예방접종</h3>
      {message ? (
        <Text size="caption" tone="danger">
          {message}
        </Text>
      ) : null}
      {shown.length ? (
        <ul className="flex flex-col gap-2">
          {shown.map((record) => (
            <li key={record.id} className="rounded-2xl bg-[#f7e7db] px-3.5 py-3">
              <p className="text-sm font-semibold text-[#352c32]">{record.vaccineName || '접종'}</p>
              <p className="mt-1 text-xs text-[#8d7266]">
                접종일 {record.vaccinatedOn}
                {record.nextVaccinationOn ? ` · 다음 ${record.nextVaccinationOn}` : ''}
                {record.hospitalName ? ` · ${record.hospitalName}` : ''}
              </p>
              {record.memo ? <p className="mt-1 text-xs text-[#8d7266]">{record.memo}</p> : null}
            </li>
          ))}
        </ul>
      ) : (
        <Text size="caption" tone="muted">
          등록된 예방접종이 없습니다.
        </Text>
      )}
      <div key={formKey} ref={formRef} className="flex flex-col gap-3">
        <label className="flex flex-col gap-1.5">
          <span className={myLabelClass}>접종 이름</span>
          <select name="vaccineNameId" className={myInputClass} defaultValue="">
            <option value="" disabled>
              선택
            </option>
            {vaccines.map((vaccine) => (
              <option key={vaccine.id} value={vaccine.id}>
                {vaccine.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={myLabelClass}>접종일</span>
          <input name="vaccinatedOn" type="date" className={myInputClass} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={myLabelClass}>다음 접종일</span>
          <input name="nextVaccinationOn" type="date" className={myInputClass} />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={myLabelClass}>병원명</span>
          <input name="hospitalName" maxLength={100} className={myInputClass} placeholder="선택" />
        </label>
        <label className="flex flex-col gap-1.5">
          <span className={myLabelClass}>메모</span>
          <input name="memo" maxLength={300} className={myInputClass} placeholder="선택" />
        </label>
      </div>
      {notice ? (
        <Text size="caption" tone={saved ? 'muted' : 'danger'}>
          {notice}
        </Text>
      ) : null}
      <button
        type="button"
        onClick={register}
        disabled={pending || vaccines.length === 0}
        className="h-12 rounded-2xl border-0 bg-[#f6d1ab] text-base font-semibold text-[#4e3b3d] disabled:opacity-60"
      >
        {pending ? '등록 중' : '예방접종 등록'}
      </button>
    </div>
  );
}
