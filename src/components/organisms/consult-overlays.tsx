'use client';

import { useState } from 'react';
import Image from 'next/image';
import type { ConsultDraft } from '@/domains/consult/domain/model';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { ConsultSubmitButton } from '@/components/atoms/consult-submit-button';
import {
  primaryActionClass,
  primarySplitClass,
  secondaryActionClass,
  secondarySplitClass,
} from '@/components/ui/action-button';
import { Section } from '@/components/ui/section';
import { ScreenFooter, ScreenScroll } from '@/components/ui/screen';
import { Heading, Text } from '@/components/ui/type';
import { consultPet, matchedVet, methodOptions } from '@/domains/consult/domain/catalog';

export type ConsultVetCard = {
  name: string;
  field: string;
  clinic: string;
  address: string;
};

function shownVet(vet?: ConsultVetCard | null): ConsultVetCard {
  return {
    name: vet?.name || '수의사',
    field: vet?.field || '',
    clinic: vet?.clinic || '',
    address: vet?.address || '',
  };
}

export function ConsultDoneBody({
  state,
  vet,
}: {
  state: ConsultDraft;
  vet?: ConsultVetCard | null;
}) {
  const pet = consultPet(state.petId, state.petName);
  const method = methodOptions.find((item) => item.id === state.method)?.label ?? '';
  const summary = [pet.name, method, state.department, state.symptoms].filter(Boolean).join(' · ');
  const reviewed = state.reviewSaved;
  const doctor = shownVet(vet);

  return (
    <>
      <ScreenScroll className="gap-4 px-5 pt-6 pb-4">
        <div className="flex flex-col items-center gap-3 text-center">
          <span className="flex size-16 items-center justify-center rounded-full bg-[#f0e5e1] [&_img]:size-8">
            <ConsultIcon name="icon-check.svg" alt="" />
          </span>
          <div>
            <Heading>상담이 완료되었어요</Heading>
            {summary ? (
              <Text size="caption" tone="muted" className="mt-1">
                {summary}
              </Text>
            ) : null}
          </div>
        </div>
        <Section tone="card" className="flex items-center gap-3 p-3">
          <Image
            src={matchedVet.photo}
            alt=""
            width={72}
            height={84}
            className="h-[84px] w-[72px] shrink-0 rounded-2xl object-cover object-[center_18%]"
          />
          <div className="min-w-0 flex-1 text-left">
            <Text weight="bold">{doctor.name}</Text>
            {doctor.field ? (
              <Text size="caption" tone="brand" className="mt-0.5">
                {doctor.field}
              </Text>
            ) : null}
            <Text size="caption" tone="brand" className="mt-0.5">
              {state.vetScore == null ? '평점 없음' : `평점 ${state.vetScore.toFixed(1)}`}
            </Text>
            {doctor.clinic ? (
              <Text size="caption" tone="muted" className="mt-1">
                {doctor.clinic}
              </Text>
            ) : null}
            {doctor.address ? (
              <Text size="caption" tone="muted">
                {doctor.address}
              </Text>
            ) : null}
          </div>
        </Section>
        {reviewed ? (
          <button
            type="submit"
            name="intent"
            value="open-sheet:review"
            aria-label="작성한 후기"
            className="w-full rounded-[20px] bg-white p-4 text-left"
          >
            <span className="flex gap-0.5">
              {[1, 2, 3, 4, 5].map((score) => (
                <span key={score} className="[&_img]:size-5">
                  <ConsultIcon
                    name={score <= state.rating ? 'icon-star.svg' : 'icon-star-empty.svg'}
                    alt=""
                  />
                </span>
              ))}
            </span>
            <Text className="mt-2">{state.review}</Text>
          </button>
        ) : null}
        <Section as="div" tone="sheet" className="overflow-hidden">
          {reviewed ? null : (
            <DoneLink intent="open-sheet:review" icon="icon-star.svg" label="후기 작성" />
          )}
          {reviewed ? null : <div className="mx-4 border-t border-[#f3ebe7]" />}
          <DoneLink intent="open-sheet:reserve" icon="icon-pin.svg" label="내원 예약" />
          <div className="mx-4 border-t border-[#f3ebe7]" />
          <DoneLink intent="block-vet" icon="icon-pin.svg" label="다시 만나지 않기" />
          <div className="mx-4 border-t border-[#f3ebe7]" />
          <DoneLink intent="open-sheet:report" icon="icon-star.svg" label="수의사 신고" />
        </Section>
        {state.fieldError && state.overlay !== 'review' && state.overlay !== 'report' ? (
          <Text size="caption" tone="danger">
            {state.fieldError}
          </Text>
        ) : null}
      </ScreenScroll>
      <ScreenFooter className="pt-2">
        <button type="submit" name="intent" value="restart" className={secondaryActionClass}>
          새 상담 시작
        </button>
      </ScreenFooter>
    </>
  );
}

export function ConsultOverlay({
  state,
  vet,
}: {
  state: ConsultDraft;
  vet?: ConsultVetCard | null;
}) {
  if (!state.overlay) {
    return null;
  }
  return (
    <div className="absolute inset-0 z-30 flex items-center justify-center bg-[#1c1416]/75 px-6">
      <button
        type="submit"
        name="intent"
        value="close"
        className="absolute inset-0"
        aria-label="닫기"
      />
      <div className="relative z-10 w-full max-w-[342px]">
        {state.overlay === 'end' ? (
          <Confirm
            title="상담을 종료하시겠습니까?"
            confirm="종료"
            confirmIntent="confirm-end"
            cancel="취소"
          />
        ) : null}
        {state.overlay === 'extend' ? <ExtendModal /> : null}
        {state.overlay === 'review' ? <ReviewModal state={state} /> : null}
        {state.overlay === 'reserve' ? <ReserveModal vet={vet} /> : null}
        {state.overlay === 'reserved' ? <ReservedModal vet={vet} /> : null}
        {state.overlay === 'report' ? <ReportModal fieldError={state.fieldError} /> : null}
        {state.overlay === 'blocked' ? (
          <NotedModal
            title="다시 만나지 않기를 저장했어요"
            body="다음 상담부터 이 수의사와는 매칭되지 않습니다."
          />
        ) : null}
        {state.overlay === 'reported' ? (
          <NotedModal title="신고를 접수했어요" body="이 상담의 신고 내용이 저장되었습니다." />
        ) : null}
      </div>
    </div>
  );
}

function Confirm({
  title,
  confirm,
  confirmIntent,
  cancel,
}: {
  title: string;
  confirm: string;
  confirmIntent: string;
  cancel: string;
}) {
  return (
    <Section as="div" tone="panel" className="p-5">
      <Text size="lead" weight="bold">
        {title}
      </Text>
      <div className="mt-4 flex gap-2">
        <button type="submit" name="intent" value="close" className={secondarySplitClass}>
          {cancel}
        </button>
        <ConsultSubmitButton intent={confirmIntent} className={primarySplitClass}>
          {confirm}
        </ConsultSubmitButton>
      </div>
    </Section>
  );
}

function ExtendModal() {
  return (
    <Section as="div" tone="soft" className="flex flex-col gap-4 p-[22px]">
      <Image src="/consult/heart-extend.png" alt="" width={56} height={56} />
      <Heading>
        맛보기 상담이
        <br />
        완료되었습니다.
      </Heading>
      <Text tone="muted">상담을 연장하겠습니까?</Text>
      <Section as="div" tone="note" className="p-3">
        <Text size="caption" tone="brand">
          상담 연장 시 유료로 진행됩니다.
        </Text>
      </Section>
      <div className="flex gap-2">
        <button type="submit" name="intent" value="close" className={secondarySplitClass}>
          거절
        </button>
        <button type="submit" name="intent" value="close" className={primarySplitClass}>
          연장
        </button>
      </div>
    </Section>
  );
}

function ReviewModal({ state }: { state: ConsultDraft }) {
  return (
    <ReviewFields
      key={state.seq}
      review={state.review}
      rating={state.rating}
      fieldError={state.fieldError}
    />
  );
}

function ReviewFields({
  review,
  rating,
  fieldError,
}: {
  review: string;
  rating: number;
  fieldError: string;
}) {
  const [length, setLength] = useState(review.length);
  const [ready, setReady] = useState(review.trim().length > 0);
  const [score, setScore] = useState(rating);

  return (
    <Section as="div" tone="soft" className="flex flex-col gap-4 p-[22px]">
      <Heading>상담은 어떠셨나요?</Heading>
      <Text size="caption" tone="muted">
        수의사 평점
      </Text>
      <input type="hidden" name="rating" value={String(score)} />
      <div className="flex justify-center gap-1" role="group" aria-label="수의사 평점">
        {[1, 2, 3, 4, 5].map((value) => (
          <button
            key={value}
            type="button"
            aria-pressed={score === value}
            aria-label={`${value}점`}
            onClick={() => setScore(value)}
          >
            <ConsultIcon name={value <= score ? 'icon-star.svg' : 'icon-star-empty.svg'} alt="" />
          </button>
        ))}
      </div>
      <textarea
        name="review"
        defaultValue={review}
        maxLength={200}
        onChange={(event) => {
          setLength(event.target.value.length);
          setReady(event.target.value.trim().length > 0);
        }}
        placeholder="1자 이상 입력해주세요."
        aria-label="후기"
        className="min-h-[174px] w-full resize-none rounded-2xl border border-[#e4d8d4] bg-white p-3.5 text-sm leading-[22px] text-[#352c32] outline-none placeholder:text-[#796a70]"
      />
      <Text size="caption" tone="muted" className="text-right">
        {length} / 200
      </Text>
      {fieldError ? (
        <Text size="caption" tone="danger">
          {fieldError}
        </Text>
      ) : null}
      <div className="flex gap-2">
        <button type="submit" name="intent" value="close" className={secondarySplitClass}>
          닫기
        </button>
        <ConsultSubmitButton
          intent="submit-review"
          disabled={score === 0 || !ready}
          className={primarySplitClass}
        >
          등록
        </ConsultSubmitButton>
      </div>
    </Section>
  );
}

function ReserveModal({ vet }: { vet?: ConsultVetCard | null }) {
  const doctor = shownVet(vet);
  return (
    <Section as="div" tone="soft" className="flex flex-col gap-4 p-[22px]">
      <Image
        src="/consult/clinic.png"
        alt=""
        width={298}
        height={120}
        className="h-[120px] w-full rounded-2xl object-cover"
      />
      <div>
        <Heading>내원 예약</Heading>
        <Text weight="bold" className="mt-2">
          {doctor.name}
        </Text>
        {doctor.clinic ? (
          <Text size="caption" tone="muted">
            {doctor.clinic}
          </Text>
        ) : null}
        {doctor.address ? (
          <Text size="caption" tone="muted">
            {doctor.address}
          </Text>
        ) : null}
      </div>
      <div className="flex gap-2">
        <button type="submit" name="intent" value="close" className={secondarySplitClass}>
          닫기
        </button>
        <ConsultSubmitButton intent="submit-reserve" className={primarySplitClass}>
          예약
        </ConsultSubmitButton>
      </div>
    </Section>
  );
}

function ReservedModal({ vet }: { vet?: ConsultVetCard | null }) {
  const doctor = shownVet(vet);
  return (
    <Section as="div" tone="panel" className="flex flex-col items-center gap-2 p-6 text-center">
      <span className="mb-1 flex size-14 items-center justify-center rounded-full bg-[#f0e5e1] [&_img]:size-7">
        <ConsultIcon name="icon-check.svg" alt="" />
      </span>
      <Heading className="text-center">예약 요청을 보냈어요</Heading>
      {doctor.clinic ? (
        <Text size="caption" tone="muted">
          {doctor.clinic}
        </Text>
      ) : null}
      <ConsultSubmitButton intent="close" className={`${primaryActionClass} mt-2`}>
        확인
      </ConsultSubmitButton>
    </Section>
  );
}

function ReportModal({ fieldError }: { fieldError: string }) {
  return (
    <Section as="div" tone="soft" className="flex flex-col gap-4 p-[22px]">
      <Heading>수의사를 신고할까요?</Heading>
      <textarea
        name="reason"
        maxLength={200}
        required
        placeholder="신고 사유를 입력해 주세요."
        aria-label="신고 사유"
        className="min-h-[140px] w-full resize-none rounded-2xl border border-[#e4d8d4] bg-white p-3.5 text-sm leading-[22px] text-[#352c32] outline-none placeholder:text-[#796a70]"
      />
      {fieldError ? (
        <Text size="caption" tone="danger">
          {fieldError}
        </Text>
      ) : null}
      <div className="flex gap-2">
        <button type="submit" name="intent" value="close" className={secondarySplitClass}>
          닫기
        </button>
        <ConsultSubmitButton intent="submit-report" className={primarySplitClass}>
          신고
        </ConsultSubmitButton>
      </div>
    </Section>
  );
}

function NotedModal({ title, body }: { title: string; body: string }) {
  return (
    <Section as="div" tone="panel" className="flex flex-col items-center gap-2 p-6 text-center">
      <Heading className="text-center">{title}</Heading>
      <Text size="caption" tone="muted">
        {body}
      </Text>
      <ConsultSubmitButton intent="close" className={`${primaryActionClass} mt-2`}>
        확인
      </ConsultSubmitButton>
    </Section>
  );
}

function DoneLink({
  intent,
  icon,
  label,
}: {
  intent: string;
  icon: 'icon-star.svg' | 'icon-pin.svg';
  label: string;
}) {
  return (
    <button
      type="submit"
      name="intent"
      value={intent}
      className="flex w-full items-center gap-3 px-4 py-3.5 text-left"
    >
      <span className="flex size-10 shrink-0 items-center justify-center rounded-2xl bg-[#f0e5e1] [&_img]:size-5">
        <ConsultIcon name={icon} alt="" />
      </span>
      <Text as="span" weight="bold" className="min-w-0 flex-1">
        {label}
      </Text>
      <span className="[&_img]:size-4">
        <ConsultIcon name="icon-chevron-right.svg" alt="" />
      </span>
    </button>
  );
}
