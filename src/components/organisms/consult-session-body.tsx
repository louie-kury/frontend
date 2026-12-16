'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { Building2, ChevronDown, MapPin, Phone } from 'lucide-react';
import type { ConsultLive } from '@/domains/consult/domain/chat';
import type { ConsultDraft } from '@/domains/consult/domain/model';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { ConsultSubmitButton } from '@/components/atoms/consult-submit-button';
import { ConsultChatThread } from '@/components/molecules/consult-chat-thread';
import { ConsultElapsed } from '@/components/molecules/consult-elapsed';
import { ConsultMethodSwitch } from '@/components/molecules/consult-method-switch';
import { useConsultCall, useConsultMethod, useRemoteAudio } from '@/components/molecules/consult-call';
import { ConsultVideoStage } from '@/components/molecules/consult-video-stage';
import { consultPet, matchedVet } from '@/domains/consult/domain/catalog';
import { secondaryActionClass } from '@/components/ui/action-button';
import { Section } from '@/components/ui/section';
import { ScreenFooter, ScreenScroll } from '@/components/ui/screen';
import { Text } from '@/components/ui/type';

function sessionVet(live: ConsultLive) {
  return {
    name: live.vetName || '수의사',
    field: live.vetField,
    clinic: live.clinic,
    address: live.clinicAddress,
    phone: live.clinicPhone,
    photo: matchedVet.photo,
  };
}

function useConsultEnded(roomId: string, initial: boolean) {
  const [ended, setEnded] = useState(initial);
  const [trackedRoom, setTrackedRoom] = useState(roomId);
  const [trackedInitial, setTrackedInitial] = useState(initial);
  if (trackedRoom !== roomId || trackedInitial !== initial) {
    setTrackedRoom(roomId);
    setTrackedInitial(initial);
    setEnded(initial);
  }
  useEffect(() => {
    if (!roomId || initial) {
      return;
    }
    let active = true;
    const source = new EventSource(`/api/consult/rooms/${roomId}/events`);
    source.onmessage = (event) => {
      if (!active) {
        return;
      }
      const data = JSON.parse(event.data) as { ended?: boolean };
      if (data.ended) {
        setEnded(true);
      }
    };
    return () => {
      active = false;
      source.close();
    };
  }, [roomId, initial]);
  return ended;
}

function usePartnerEnded(ended: boolean) {
  const router = useRouter();
  const selfEnded = useRef(false);
  const [notice, setNotice] = useState(false);

  useEffect(() => {
    const form = document.getElementById('consult-session-form');
    if (!form) return;
    const mark = (event: Event) => {
      const submitter = (event as SubmitEvent).submitter;
      const intent =
        submitter instanceof HTMLButtonElement || submitter instanceof HTMLInputElement
          ? submitter.value
          : '';
      if (intent === 'confirm-end') selfEnded.current = true;
    };
    form.addEventListener('submit', mark);
    return () => form.removeEventListener('submit', mark);
  }, []);

  useEffect(() => {
    if (!ended || selfEnded.current) return;
    setNotice(true);
    const timer = window.setTimeout(() => {
      router.replace('/consult/done');
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [ended, router]);

  return notice;
}

export function ConsultSessionBody({ state, live }: { state: ConsultDraft; live: ConsultLive }) {
  const elapsed = useSessionClock(live.openedAt);
  const ended = useConsultEnded(live.roomId, live.ended);
  const partnerEnded = usePartnerEnded(ended);
  const vet = sessionVet(live);
  const [micOn, setMicOn] = useState(true);
  const [videoOn, setVideoOn] = useState(true);
  const [expanded, setExpanded] = useState(false);
  const [expandedMethod, setExpandedMethod] = useState(state.method);
  const pet = consultPet(state.petId, state.petName);
  const remoteMethod = useConsultMethod(live.roomId);
  const methodSync = useRef('');
  useEffect(() => {
    if (remoteMethod !== 'voice' && remoteMethod !== 'video' && remoteMethod !== 'chat') return;
    if (remoteMethod === state.method || methodSync.current === remoteMethod) return;
    const form = document.getElementById('consult-session-form');
    if (!(form instanceof HTMLFormElement)) return;
    methodSync.current = remoteMethod;
    const button = document.createElement('button');
    button.type = 'submit';
    button.name = 'intent';
    button.value = `set-method:${remoteMethod}`;
    button.hidden = true;
    form.append(button);
    button.click();
    button.remove();
  }, [remoteMethod, state.method]);
  const tabbed = state.method === 'video' && (state.panel === 'memo' || state.panel === 'chat');
  if (expanded && expandedMethod !== state.method) {
    setExpanded(false);
    setExpandedMethod(state.method);
  }
  const fullscreen = state.method === 'video' && expanded;

  if (ended || state.method === 'chat') {
    return (
      <>
        <ChatDesk state={state} elapsed={elapsed} live={live} ended={ended} />
        {partnerEnded ? <PartnerEndedNotice /> : null}
      </>
    );
  }

  return (
    <>
      {partnerEnded ? <PartnerEndedNotice /> : null}
      <ScreenScroll className="gap-2 px-5 pt-2 pb-3">
        <div className="sticky top-0 z-10 bg-[#faf6f2] pb-1">
          <ConsultMethodSwitch method={state.method} />
        </div>
        <VetCard ended={false} collapsible={state.method === 'video'} vet={vet} />
        {state.method === 'voice' ? (
          <VoiceStage
            roomId={live.roomId}
            micOn={micOn}
            onMic={() => setMicOn((value) => !value)}
            name={pet.name}
            elapsed={elapsed}
          />
        ) : (
          <ConsultVideoStage
            roomId={live.roomId}
            petName={pet.name}
            vetName={vet.name}
            elapsed={elapsed}
            micOn={micOn}
            videoOn={videoOn}
            fullscreen={fullscreen}
            onMic={() => setMicOn((value) => !value)}
            onVideo={() => setVideoOn((value) => !value)}
            onFullscreen={() => {
              setExpandedMethod(state.method);
              setExpanded((value) => !value);
            }}
          />
        )}
        {state.method === 'video' && !tabbed ? (
          <MemoCard memo={state.memo} seq={state.seq} />
        ) : null}
        {tabbed ? <TabbedDesk state={state} live={live} /> : null}
      </ScreenScroll>
      <ScreenFooter className="pt-2">
        <ConsultSubmitButton intent="open-end" className={secondaryActionClass}>
          상담 종료
        </ConsultSubmitButton>
      </ScreenFooter>
    </>
  );
}

export function VetCard({
  ended,
  collapsible = false,
  vet = matchedVet,
}: {
  ended: boolean;
  collapsible?: boolean;
  vet?: {
    name: string;
    field: string;
    clinic: string;
    address: string;
    phone?: string;
    photo: string;
  };
}) {
  const [open, setOpen] = useState(true);
  const status = ended ? '상담 종료' : '상담중';

  if (collapsible && !open) {
    return (
      <button
        type="button"
        aria-expanded={false}
        aria-label="수의사 정보 열기"
        onClick={() => setOpen(true)}
        className="flex w-full items-center gap-2 rounded-[20px] bg-[#fffdfa] px-2.5 py-2 text-left"
      >
        <Image
          src={vet.photo}
          alt=""
          width={32}
          height={32}
          className="size-8 rounded-full object-cover object-[center_18%]"
        />
        <Text as="span" weight="medium" className="min-w-0 truncate">
          {vet.name}
        </Text>
        <StatusPill>{status}</StatusPill>
        <DisclosureMark open={false} className="ml-auto" />
      </button>
    );
  }

  return (
    <Section tone="card" className="p-3">
      <div className="flex items-center gap-2">
        <Image
          src={vet.photo}
          alt={`${vet.name} 프로필`}
          width={44}
          height={44}
          className="size-11 shrink-0 rounded-full object-cover object-[center_18%] ring-2 ring-[#f3ebe7]"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <Text weight="bold" className="min-w-0 truncate">
              {vet.name}
            </Text>
            <StatusPill>{status}</StatusPill>
          </div>
          {vet.field ? (
            <Text size="caption" tone="brand" className="mt-0.5 truncate">
              {vet.field}
            </Text>
          ) : null}
        </div>
        {collapsible ? (
          <button
            type="button"
            aria-expanded
            aria-label="수의사 정보 접기"
            onClick={() => setOpen(false)}
            className="flex size-6 shrink-0 items-center justify-center self-start rounded-full text-[#8d7c80] transition-colors hover:bg-[#f3ebe7]"
          >
            <DisclosureMark open />
          </button>
        ) : null}
      </div>
      {vet.clinic || vet.address ? (
        <div className="mt-2.5 flex flex-col gap-1 border-t border-[#f3ebe7] pt-2.5">
          {vet.clinic ? (
            <p className="flex items-center gap-1.5 text-[11px] leading-4 text-[#796a70]">
              <Building2
                aria-hidden
                className="size-3 shrink-0 text-[#a8989c]"
                strokeWidth={1.75}
              />
              <span className="min-w-0 truncate">{vet.clinic}</span>
            </p>
          ) : null}
          {vet.address ? (
            <p className="flex items-center gap-1.5 text-[11px] leading-4 text-[#796a70]">
              <MapPin aria-hidden className="size-3 shrink-0 text-[#a8989c]" strokeWidth={1.75} />
              <span className="min-w-0 truncate">{vet.address}</span>
            </p>
          ) : null}
          {vet.phone ? (
            <p className="flex items-center gap-1.5 text-[11px] leading-4 text-[#796a70]">
              <Phone aria-hidden className="size-3 shrink-0 text-[#a8989c]" strokeWidth={1.75} />
              <span className="min-w-0 truncate">{vet.phone}</span>
            </p>
          ) : null}
        </div>
      ) : null}
    </Section>
  );
}

function StatusPill({ children }: { children: string }) {
  return (
    <span className="shrink-0 rounded-full bg-[#e7f2ec] px-1.5 py-px text-[10px] leading-4 font-medium text-[#38684f]">
      {children}
    </span>
  );
}

function DisclosureMark({ open, className = '' }: { open: boolean; className?: string }) {
  return (
    <ChevronDown
      aria-hidden
      strokeWidth={1.75}
      className={`size-3.5 shrink-0 text-[#8d7c80] transition-transform duration-200 ${open ? 'rotate-180' : ''} ${className}`}
    />
  );
}

function useSessionClock(openedAt: string) {
  const [elapsed, setElapsed] = useState('00:00:00');

  useEffect(() => {
    const parsed = Date.parse(openedAt);
    const started = Number.isNaN(parsed) ? Date.now() : parsed;
    const tick = () => {
      const total = Math.floor((Date.now() - started) / 1000);
      const hours = Math.floor(total / 3600);
      const minutes = Math.floor((total % 3600) / 60);
      const seconds = total % 60;
      const pad = (value: number) => String(value).padStart(2, '0');
      setElapsed(`${pad(hours)}:${pad(minutes)}:${pad(seconds)}`);
    };
    tick();
    const timer = window.setInterval(tick, 1000);
    return () => window.clearInterval(timer);
  }, [openedAt]);

  return elapsed;
}

function VoiceStage({
  roomId,
  micOn,
  onMic,
  name,
  elapsed,
}: {
  roomId: string;
  micOn: boolean;
  onMic: () => void;
  name: string;
  elapsed: string;
}) {
  const call = useConsultCall(roomId, 'caregiver', roomId ? 'voice' : '');
  const remoteAudio = useRemoteAudio(call.remoteStream);
  const heard = Boolean(call.remoteStream?.getAudioTracks().length);
  useEffect(() => {
    call.localStream?.getAudioTracks().forEach((track) => {
      track.enabled = micOn;
    });
  }, [call.localStream, micOn]);
  return (
    <div className="flex h-[220px] flex-col items-center justify-center gap-3 rounded-[20px] bg-[#352c32] text-white">
      <audio ref={remoteAudio} autoPlay />
      <span className="flex size-14 items-center justify-center rounded-full bg-white/10">
        <ConsultIcon name="icon-voice.svg" alt="" />
      </span>
      <p className="text-sm leading-[22px] font-medium">음성 상담 · {name}</p>
      <p className="text-xs text-white/80">{heard ? '수의사 음성이 연결되었습니다' : '수의사 음성을 연결하는 중'}</p>
      <ConsultElapsed elapsed={elapsed} submit />
      <button
        type="button"
        aria-pressed={micOn}
        aria-label={micOn ? '마이크 끄기' : '마이크 켜기'}
        onClick={onMic}
        className="flex h-8 w-9 items-center justify-center rounded-xl bg-[#77565e]"
      >
        <ConsultIcon name="icon-mic.svg" alt="" />
      </button>
    </div>
  );
}

function TabbedDesk({ state, live }: { state: ConsultDraft; live: ConsultLive }) {
  const memoOn = state.panel !== 'chat';
  return (
    <Section tone="white" className="relative flex min-h-[280px] flex-1 flex-col p-3.5">
      <div className="flex gap-2">
        <button
          type="submit"
          name="intent"
          value="set-panel:chat"
          className={`flex h-[38px] flex-1 items-center justify-center rounded-xl ${memoOn ? 'bg-[#fffdfa]' : 'bg-[#77565e]'}`}
        >
          <Text as="span" weight="medium" tone={memoOn ? 'muted' : 'white'}>
            채팅
          </Text>
        </button>
        <button
          type="submit"
          name="intent"
          value="set-panel:memo"
          className={`flex h-[38px] flex-1 items-center justify-center rounded-xl ${memoOn ? 'bg-[#77565e]' : 'bg-[#fffdfa]'}`}
        >
          <Text as="span" weight="medium" tone={memoOn ? 'white' : 'muted'}>
            메모
          </Text>
        </button>
      </div>
      {memoOn ? (
        <MemoField memo={state.memo} seq={state.seq} />
      ) : (
        <div data-chat-desk className="mt-3 flex min-h-0 flex-1 flex-col">
          <ConsultChatThread live={live} />
        </div>
      )}
    </Section>
  );
}

function MemoCard({ memo, seq }: { memo: string; seq: number }) {
  const [open, setOpen] = useState(memo.trim().length > 0);
  return (
    <Section tone="white" className={open ? 'shrink-0 p-2.5' : 'shrink-0 px-3 py-1.5'}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls="consult-memo"
        aria-label={open ? '메모 닫기' : '메모 열기'}
        onClick={() => setOpen((value) => !value)}
        className="flex h-7 w-full items-center"
      >
        <Text as="span" size="caption" weight="medium" tone="brand">
          메모
        </Text>
        <DisclosureMark open={open} className="ml-auto" />
      </button>
      <div id="consult-memo" className={open ? '' : 'hidden'}>
        <MemoField memo={memo} seq={seq} />
      </div>
    </Section>
  );
}

function MemoField({ memo, seq }: { memo: string; seq: number }) {
  return (
    <textarea
      key={`memo-${seq}`}
      name="memo"
      defaultValue={memo}
      placeholder="메모할 내용을 입력해주세요."
      aria-label="상담 메모"
      className="mt-1.5 min-h-[88px] w-full resize-none rounded-xl bg-[#faf6f2] px-3 py-2 text-xs leading-[18px] text-[#352c32] outline-none placeholder:text-[#a8989c]"
    />
  );
}

function VetFacts({
  vet,
}: {
  vet: { field: string; clinic: string; address: string; phone?: string };
}) {
  if (!vet.field && !vet.clinic && !vet.address && !vet.phone) return null;
  return (
    <div className="mt-0.5 flex flex-col">
      {vet.field ? (
        <Text size="caption" tone="brand" className="truncate">
          {vet.field}
        </Text>
      ) : null}
      {vet.clinic ? (
        <Text size="caption" tone="muted" className="truncate">
          {vet.clinic}
        </Text>
      ) : null}
      {vet.address ? (
        <Text size="caption" tone="muted" className="truncate">
          {vet.address}
        </Text>
      ) : null}
      {vet.phone ? (
        <Text size="caption" tone="muted" className="truncate">
          {vet.phone}
        </Text>
      ) : null}
    </div>
  );
}

function PartnerEndedNotice() {
  return (
    <div className="absolute inset-0 z-40 flex items-center justify-center bg-[#1c1416]/75 px-6">
      <p
        role="status"
        aria-live="assertive"
        className="w-full max-w-[342px] rounded-[28px] bg-white p-5 text-base leading-6 font-bold text-[#352c32]"
      >
        수의사가 상담을 종료했습니다.
      </p>
    </div>
  );
}

function ChatDesk({
  state,
  elapsed,
  live,
  ended,
}: {
  state: ConsultDraft;
  elapsed: string;
  live: ConsultLive;
  ended: boolean;
}) {
  const vet = sessionVet(live);
  return (
    <div data-chat-desk className="flex min-h-0 flex-1 flex-col bg-[#faf6f2]">
      <div className="flex shrink-0 items-start gap-2.5 border-b border-[#e4d8d4] bg-white px-4 py-2.5">
        <Image
          src={vet.photo}
          alt=""
          width={40}
          height={40}
          className="size-10 rounded-full object-cover"
        />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <Text weight="bold" className="min-w-0 truncate">
              {vet.name}
            </Text>
            {ended ? (
              <Text size="caption" className="shrink-0 text-[#38684f]">
                상담 종료
              </Text>
            ) : (
              <ConsultElapsed elapsed={elapsed} tone="light" />
            )}
          </div>
          <VetFacts vet={vet} />
        </div>
        {ended ? null : (
          <button
            type="submit"
            name="intent"
            value="open-end"
            className="shrink-0 rounded-full px-2.5 py-1.5 text-xs leading-[18px] font-bold text-[#b14040]"
          >
            종료
          </button>
        )}
      </div>
      {ended ? null : (
        <div className="shrink-0 border-b border-[#e4d8d4] bg-[#faf6f2] px-4 py-2">
          <ConsultMethodSwitch method={state.method} />
        </div>
      )}
      <ConsultChatThread live={{ ...live, ended }} />
    </div>
  );
}
