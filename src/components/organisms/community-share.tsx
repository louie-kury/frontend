'use client';

import { useState, type ReactNode } from 'react';
import { methodOptions, symptomOptions } from '@/domains/consult/domain/catalog';
import { parseConsultShare } from '@/domains/board/domain/share';
import { shareConsultPost } from '@/domains/board/interface/actions';
import { BoardScreen } from '@/components/templates/board-screen';
import { primaryActionClass } from '@/components/ui/action-button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ScreenForm } from '@/components/ui/screen';

export function CommunityShare({
  error,
  symptom,
  method,
  date,
}: {
  error?: string;
  symptom: string;
  method: string;
  date: string;
}) {
  const [symptomValue, setSymptom] = useState(
    symptomOptions.includes(symptom as (typeof symptomOptions)[number]) ? symptom : '',
  );
  const [methodValue, setMethod] = useState(
    methodOptions.some((item) => item.label === method) ? method : '',
  );
  const [dateValue, setDate] = useState(/^\d{4}\.\d{2}\.\d{2}$/.test(date) ? date : '');
  const [note, setNote] = useState('');
  const ready = Boolean(
    parseConsultShare({ symptom: symptomValue, method: methodValue, date: dateValue, note }),
  );

  return (
    <BoardScreen
      title="상담 공유"
      backHref="/community"
      footer={
        <button
          type="submit"
          form="consult-share-form"
          className={primaryActionClass}
          disabled={!ready}
        >
          상담 공유하기
        </button>
      }
    >
      <ScreenForm id="consult-share-form" action={shareConsultPost} className="gap-4">
        <p className="text-[13px] leading-5 text-[#8d7266]">
          증상 분류, 상담 방식, 날짜, 한 줄 메모만 홈의 공유 상담으로 올라갑니다. 커뮤니티 글
          목록에는 나오지 않으며, 상담 원문과 이름, 전화번호, 주소는 올리지 않습니다.
        </p>
        <input type="hidden" name="symptom" value={symptomValue} />
        <input type="hidden" name="method" value={methodValue} />
        <Field label="증상 분류">
          <Select value={symptomValue || undefined} onValueChange={setSymptom}>
            <SelectTrigger aria-label="증상 분류" marked={Boolean(symptomValue)}>
              <SelectValue placeholder="증상을 선택하세요" />
            </SelectTrigger>
            <SelectContent>
              {symptomOptions.map((item) => (
                <SelectItem key={item} value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="상담 방식">
          <Select value={methodValue || undefined} onValueChange={setMethod}>
            <SelectTrigger aria-label="상담 방식" marked={Boolean(methodValue)}>
              <SelectValue placeholder="방식을 선택하세요" />
            </SelectTrigger>
            <SelectContent>
              {methodOptions.map((item) => (
                <SelectItem key={item.id} value={item.label}>
                  {item.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <Field label="날짜">
          <input
            name="date"
            value={dateValue}
            onChange={(event) => setDate(event.target.value)}
            placeholder="2026.10.01"
            aria-label="날짜"
            inputMode="numeric"
            className="h-14 w-full rounded-xl border border-[#e6d8d2] bg-white px-3.5 text-[16px] leading-6 text-[#4e3b3d] outline-none placeholder:text-[#8d7266]"
          />
        </Field>
        <Field label="한 줄 메모">
          <textarea
            name="note"
            value={note}
            maxLength={80}
            rows={2}
            onChange={(event) => setNote(event.target.value)}
            placeholder="상담 내용은 적지 마세요."
            aria-label="한 줄 메모"
            className="w-full resize-none rounded-xl border border-[#e6d8d2] bg-white px-3.5 py-3 text-[16px] leading-6 text-[#4e3b3d] outline-none placeholder:text-[#8d7266]"
          />
          <p className="text-[12px] leading-4 text-[#8d7266]">{note.length}/80</p>
        </Field>
        {error ? (
          <p className="text-[13px] leading-5 text-[#c4513a]">
            {error === 'login'
              ? '아이디로 로그인하면 상담을 공유할 수 있습니다.'
              : error === 'failed'
                ? '상담을 공유하지 못했습니다.'
                : '증상, 방식, 날짜를 확인해 주세요.'}
          </p>
        ) : null}
      </ScreenForm>
    </BoardScreen>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-1">
      <span className="text-[13px] leading-5 text-[#4e3b3d]">{label}</span>
      {children}
    </label>
  );
}
