'use client';

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import {
  Maximize2,
  Mic,
  MicOff,
  Minimize2,
  PhoneOff,
  SwitchCamera,
  Video,
  VideoOff,
} from 'lucide-react';
import { ConsultElapsed } from '@/components/molecules/consult-elapsed';
import { useConsultCall, useRemoteAudio } from '@/components/molecules/consult-call';
import { matchedVet } from '@/domains/consult/domain/catalog';

const PIP_WIDTH = 96;
const PIP_HEIGHT = 128;
const FORM_ID = 'consult-session-form';
const controlIconClass = 'size-[18px] text-white';

export function ConsultVideoStage({
  roomId = '',
  petName,
  vetName = matchedVet.name,
  elapsed,
  micOn,
  videoOn,
  fullscreen,
  onMic,
  onVideo,
  onFullscreen,
}: {
  roomId?: string;
  petName: string;
  vetName?: string;
  elapsed: string;
  micOn: boolean;
  videoOn: boolean;
  fullscreen: boolean;
  onMic: () => void;
  onVideo: () => void;
  onFullscreen: () => void;
}) {
  const stageRef = useRef<HTMLDivElement>(null);
  const localVideo = useRef<HTMLVideoElement>(null);
  const remoteVideo = useRef<HTMLVideoElement>(null);
  const call = useConsultCall(roomId, 'caregiver', roomId ? 'video' : '');
  const remoteAudio = useRemoteAudio(call.remoteStream);
  const stream = useRef<MediaStream | null>(null);
  const bindLocalVideo = useCallback((element: HTMLVideoElement | null) => {
    localVideo.current = element;
    const media = call.localStream || stream.current;
    if (!element || !media || element.srcObject === media) {
      return;
    }
    element.srcObject = media;
    void element.play().catch(() => undefined);
  }, [call.localStream]);
  const bindRemoteVideo = useCallback((element: HTMLVideoElement | null) => {
    remoteVideo.current = element;
    const media = call.remoteStream;
    if (!element || !media || element.srcObject === media) {
      return;
    }
    element.srcObject = media;
    element.muted = true;
    void element.play().catch(() => undefined);
  }, [call.remoteStream]);
  const cameras = useRef<MediaDeviceInfo[]>([]);
  const drag = useRef<{ dx: number; dy: number; width: number; height: number } | null>(null);
  const [pip, setPip] = useState<{ x: number; y: number } | null>(null);
  const [showingPet, setShowingPet] = useState(false);
  const [ready, setReady] = useState(false);
  const [switching, setSwitching] = useState(false);
  const [cameraError, setCameraError] = useState('');

  useEffect(() => {
    const media = call.localStream;
    if (!media) return;
    media.getVideoTracks().forEach((track) => {
      track.enabled = videoOn;
    });
    media.getAudioTracks().forEach((track) => {
      track.enabled = micOn;
    });
    const element = localVideo.current;
    if (!element || element.srcObject === media) return;
    element.srcObject = media;
    void element.play().catch(() => undefined);
  }, [call.localStream, fullscreen, micOn, videoOn]);

  useEffect(() => {
    const element = remoteVideo.current;
    const media = call.remoteStream;
    if (!element || !media || element.srcObject === media) return;
    element.srcObject = media;
    element.muted = true;
    void element.play().catch(() => undefined);
  }, [call.remoteStream, fullscreen]);

  useEffect(() => {
    if (roomId) return;
    if (!videoOn) {
      stopLocalCamera(stream, localVideo);
      return;
    }
    const attempt = new AbortController();
    void openLocalCamera({ facingMode: 'user' }, stream, localVideo, cameras, attempt.signal)
      .then((petCamera) => {
        if (attempt.signal.aborted) {
          return;
        }
        setShowingPet(petCamera);
        setReady(true);
        setCameraError('');
      })
      .catch(() => {
        if (!attempt.signal.aborted) {
          setReady(false);
          setCameraError('카메라를 사용할 수 없습니다.');
        }
      });
    return () => {
      attempt.abort();
      stopLocalCamera(stream, localVideo);
    };
  }, [roomId, videoOn]);

  useEffect(() => {
    const stage = stageRef.current;
    if (!stage) {
      return;
    }
    const observer = new ResizeObserver(() => {
      const current = stageRef.current;
      if (!current) {
        return;
      }
      setPip((position) =>
        position ? clampPip(position, current.clientWidth, current.clientHeight) : position,
      );
    });
    observer.observe(stage);
    return () => observer.disconnect();
  }, [fullscreen]);

  useEffect(() => {
    if (!fullscreen) {
      return;
    }
    function onKey(event: KeyboardEvent) {
      if (event.key !== 'Escape' || document.querySelector('#app-screen [aria-label="닫기"]')) {
        return;
      }
      onFullscreen();
    }
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [fullscreen, onFullscreen]);

  async function switchCamera() {
    if (!videoOn || switching) {
      return;
    }
    setSwitching(true);
    try {
      const currentId = stream.current?.getVideoTracks()[0]?.getSettings().deviceId ?? '';
      const listed = cameras.current;
      const currentIndex = listed.findIndex((item) => item.deviceId === currentId);
      const nextCamera = listed[(Math.max(0, currentIndex) + 1) % listed.length];
      const constraints: MediaTrackConstraints =
        listed.length > 1 && nextCamera
          ? { deviceId: { exact: nextCamera.deviceId } }
          : { facingMode: showingPet ? 'user' : 'environment' };
      const petCamera = await openLocalCamera(
        constraints,
        stream,
        localVideo,
        cameras,
        new AbortController().signal,
      );
      setShowingPet(petCamera);
      setReady(true);
      setCameraError('');
    } catch {
      setCameraError('다른 카메라로 바꾸지 못했습니다.');
    } finally {
      setSwitching(false);
    }
  }

  function movePip(clientX: number, clientY: number) {
    const stage = stageRef.current;
    const session = drag.current;
    if (!stage || !session) {
      return;
    }
    const bounds = stage.getBoundingClientRect();
    setPip(
      clampPip(
        {
          x: clientX - bounds.left - session.dx,
          y: clientY - bounds.top - session.dy,
        },
        bounds.width,
        bounds.height,
        session.width,
        session.height,
      ),
    );
  }

  function onPipPointerDown(event: ReactPointerEvent<HTMLDivElement>) {
    if (event.button !== 0) {
      return;
    }
    const stage = stageRef.current;
    if (!stage) {
      return;
    }
    const stageRect = stage.getBoundingClientRect();
    const pipRect = event.currentTarget.getBoundingClientRect();
    drag.current = {
      dx: event.clientX - pipRect.left,
      dy: event.clientY - pipRect.top,
      width: pipRect.width,
      height: pipRect.height,
    };
    try {
      event.currentTarget.setPointerCapture(event.pointerId);
    } catch {
      // Some pointer events cannot be captured. Dragging still follows the pointer.
    }
    setPip({ x: pipRect.left - stageRect.left, y: pipRect.top - stageRect.top });
  }

  function onPipKeyDown(event: ReactKeyboardEvent<HTMLDivElement>) {
    const step = event.key.startsWith('Arrow') ? 16 : 0;
    if (!step) {
      return;
    }
    const stage = stageRef.current;
    if (!stage) {
      return;
    }
    event.preventDefault();
    const current = pip ?? { x: Math.max(0, stage.clientWidth - PIP_WIDTH - 10), y: 84 };
    const next = {
      x: current.x + (event.key === 'ArrowLeft' ? -step : event.key === 'ArrowRight' ? step : 0),
      y: current.y + (event.key === 'ArrowUp' ? -step : event.key === 'ArrowDown' ? step : 0),
    };
    setPip(clampPip(next, stage.clientWidth, stage.clientHeight));
  }

  const cameraReady = videoOn && (Boolean(roomId && call.localStream) || ready);
  const remoteReady = Boolean(call.remoteStream?.getVideoTracks().length);
  const host = fullscreen ? document.getElementById('app-screen') : null;
  const selfLabel = showingPet ? petName : '나';
  const stage = (
    <div
      ref={stageRef}
      className={
        fullscreen
          ? 'absolute inset-0 z-20 overflow-hidden bg-[#352c32]'
          : 'relative min-h-[240px] flex-1 overflow-hidden rounded-[20px] bg-[#352c32]'
      }
    >
      <Image src={matchedVet.photo} alt="" fill className="object-cover" sizes="412px" />
      <audio ref={remoteAudio} autoPlay />
      <video
        ref={bindRemoteVideo}
        autoPlay
        muted
        playsInline
        aria-label={`${vetName} 카메라`}
        className={`absolute inset-0 h-full w-full object-cover ${remoteReady ? '' : 'hidden'}`}
      />
      {remoteReady ? null : (
        <p className="absolute inset-x-8 top-1/2 z-[1] -translate-y-1/2 text-center text-sm font-medium text-white">
          {roomId ? '수의사 화면을 연결하는 중' : ''}
        </p>
      )}
      <div className="absolute top-2.5 left-2.5 z-10 flex flex-col items-start gap-1.5">
        <ConsultElapsed elapsed={elapsed} submit form={FORM_ID} />
        <p className="rounded-full bg-black/45 px-3 py-1 text-[12px] leading-4 font-medium text-white backdrop-blur-sm">
          {vetName}
        </p>
      </div>
      <div
        role="group"
        tabIndex={0}
        aria-label={showingPet ? `${petName} 화면, 끌어서 이동` : '내 화면, 끌어서 이동'}
        onPointerDown={onPipPointerDown}
        onPointerMove={(event) => movePip(event.clientX, event.clientY)}
        onPointerUp={() => {
          drag.current = null;
        }}
        onKeyDown={onPipKeyDown}
        style={pip ? { left: pip.x, top: pip.y } : undefined}
        className={`absolute z-[1] h-[128px] w-[96px] cursor-grab touch-none overflow-hidden rounded-2xl border-2 border-white bg-[#1c1416] shadow-[0_8px_18px_rgba(28,20,22,0.35)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white active:cursor-grabbing ${pip ? '' : 'top-[84px] right-2.5'}`}
      >
        <video
          ref={bindLocalVideo}
          autoPlay
          muted
          playsInline
          aria-label={showingPet ? `${petName} 카메라` : '내 카메라'}
          className={`pointer-events-none h-full w-full object-cover ${cameraReady && !showingPet ? '-scale-x-100' : ''} ${cameraReady ? '' : 'hidden'}`}
        />
        {cameraReady ? null : (
          <p className="flex h-full items-center px-2 text-center text-[11px] leading-4 text-white">
            {videoOn ? cameraError || '카메라 준비 중' : '카메라 꺼짐'}
          </p>
        )}
        <span className="absolute bottom-1 left-1 rounded bg-[#1c1416]/70 px-1 text-[10px] leading-4 text-white">
          {selfLabel}
        </span>
      </div>
      <div className="absolute bottom-2 left-1/2 z-10 flex -translate-x-1/2 gap-1.5">
        <button
          type="button"
          aria-pressed={micOn}
          aria-label={micOn ? '마이크 끄기' : '마이크 켜기'}
          onClick={onMic}
          className="flex h-8 w-9 items-center justify-center rounded-xl bg-[#77565e]"
        >
          {micOn ? (
            <Mic className={controlIconClass} aria-hidden />
          ) : (
            <MicOff className={controlIconClass} aria-hidden />
          )}
        </button>
        <button
          type="button"
          aria-pressed={videoOn}
          aria-label={videoOn ? '카메라 끄기' : '카메라 켜기'}
          onClick={onVideo}
          className="flex h-8 w-9 items-center justify-center rounded-xl bg-[#77565e]"
        >
          {videoOn ? (
            <Video className={controlIconClass} aria-hidden />
          ) : (
            <VideoOff className={controlIconClass} aria-hidden />
          )}
        </button>
        <button
          type="button"
          aria-label={showingPet ? '내 카메라로 전환' : `${petName} 카메라로 전환`}
          disabled={!videoOn || switching}
          onClick={() => {
            void switchCamera();
          }}
          className="flex h-8 w-9 items-center justify-center rounded-xl bg-[#77565e] disabled:opacity-50"
        >
          <SwitchCamera className={controlIconClass} aria-hidden />
        </button>
        <button
          type="button"
          aria-pressed={fullscreen}
          aria-label={fullscreen ? '전체 화면 나가기' : '전체 화면'}
          onClick={onFullscreen}
          className="flex h-8 w-9 items-center justify-center rounded-xl bg-[#77565e]"
        >
          {fullscreen ? (
            <Minimize2 className={controlIconClass} aria-hidden />
          ) : (
            <Maximize2 className={controlIconClass} aria-hidden />
          )}
        </button>
        <button
          type="submit"
          form={FORM_ID}
          name="intent"
          value="open-end"
          aria-label="통화 종료"
          className="flex h-8 w-10 items-center justify-center rounded-xl bg-[#b14040]"
        >
          <PhoneOff className={controlIconClass} aria-hidden />
        </button>
      </div>
    </div>
  );

  if (fullscreen && host) {
    return createPortal(stage, host);
  }
  return stage;
}

function clampPip(
  position: { x: number; y: number },
  stageWidth: number,
  stageHeight: number,
  width = PIP_WIDTH,
  height = PIP_HEIGHT,
) {
  return {
    x: Math.min(Math.max(0, position.x), Math.max(0, stageWidth - width)),
    y: Math.min(Math.max(0, position.y), Math.max(0, stageHeight - height)),
  };
}

async function openLocalCamera(
  video: MediaTrackConstraints,
  stream: RefObject<MediaStream | null>,
  localVideo: RefObject<HTMLVideoElement | null>,
  cameras: RefObject<MediaDeviceInfo[]>,
  signal: AbortSignal,
) {
  const next = await navigator.mediaDevices.getUserMedia({ video, audio: false });
  if (signal.aborted) {
    next.getTracks().forEach((track) => track.stop());
    throw new DOMException('Camera opening was cancelled', 'AbortError');
  }
  const previous = stream.current;
  stream.current = next;
  const element = localVideo.current;
  if (element) {
    element.srcObject = next;
    await element.play().catch(() => undefined);
  }
  previous?.getTracks().forEach((track) => track.stop());
  const listed = await navigator.mediaDevices.enumerateDevices();
  cameras.current = listed.filter((item) => item.kind === 'videoinput' && item.deviceId);
  return next.getVideoTracks()[0]?.getSettings().facingMode === 'environment';
}

function stopLocalCamera(
  stream: RefObject<MediaStream | null>,
  localVideo: RefObject<HTMLVideoElement | null>,
) {
  stream.current?.getTracks().forEach((track) => track.stop());
  stream.current = null;
  if (localVideo.current) {
    localVideo.current.srcObject = null;
  }
}
