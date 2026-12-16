'use client';

import { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import type { ConsultChatView, ConsultLive } from '@/domains/consult/domain/chat';
import { loadConsultChat, sendConsultChat } from '@/domains/consult/interface/chatActions';
import { uploadMediaFile } from '@/domains/media/interface/actions';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { matchedVet } from '@/domains/consult/domain/catalog';

const IMAGE_LIMIT = 10 * 1024 * 1024;
const VIDEO_LIMIT = 30 * 1024 * 1024;

type LocalPreview = { url: string; kind: 'image' | 'video' };

export function ConsultChatThread({ live }: { live: ConsultLive }) {
  const scroller = useRef<HTMLDivElement>(null);
  const urls = useRef<string[]>([]);
  const typingSent = useRef(0);
  const [draft, setDraft] = useState('');
  const [attachment, setAttachment] = useState<{
    url: string;
    kind: 'image' | 'video';
    name: string;
    file: File;
  } | null>(null);
  const [messages, setMessages] = useState<ConsultChatView[]>(live.messages);
  const [closed, setClosed] = useState(live.ended);
  const [previews, setPreviews] = useState<Record<string, LocalPreview>>({});
  const [notice, setNotice] = useState(live.error);
  const [sending, setSending] = useState(false);
  const [partnerTyping, setPartnerTyping] = useState(false);
  if (live.ended && !closed) {
    setClosed(true);
  }

  useEffect(() => {
    const node = scroller.current;
    if (node) {
      node.scrollTop = node.scrollHeight;
    }
  }, [messages.length, partnerTyping, attachment]);

  useEffect(() => {
    if (!live.roomId) {
      return;
    }
    let active = true;
    const source = new EventSource(`/api/consult/rooms/${live.roomId}/events`);
    source.onmessage = (event) => {
      if (!active) {
        return;
      }
      const next = JSON.parse(event.data) as
        | ConsultChatView[]
        | { messages?: ConsultChatView[]; ended?: boolean; partnerTyping?: boolean };
      if (Array.isArray(next)) {
        setMessages(next);
        return;
      }
      setPartnerTyping(next.partnerTyping === true);
      if (Array.isArray(next.messages)) {
        setMessages(next.messages);
      }
      if (next.ended) {
        setClosed(true);
      }
    };
    source.addEventListener('denied', () => {
      if (active) {
        setNotice('상담 채팅을 불러오지 못했습니다.');
      }
    });
    void loadConsultChat(live.roomId).then((loaded) => {
      if (!active) {
        return;
      }
      if (loaded.error) {
        setNotice(loaded.error);
        return;
      }
      setMessages(loaded.messages);
      if (loaded.ended) {
        setClosed(true);
      }
    });
    return () => {
      active = false;
      source.close();
    };
  }, [live.roomId]);

  useEffect(() => {
    const owned = urls.current;
    return () => {
      owned.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  function publishTyping(active: boolean) {
    if (!live.roomId) return;
    const now = Date.now();
    if (active && now - typingSent.current < 800) return;
    typingSent.current = active ? now : 0;
    void fetch(`/api/consult/rooms/${live.roomId}/typing`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ active }),
    });
  }

  function updateDraft(value: string) {
    setDraft(value);
    publishTyping(Boolean(value.trim()));
  }

  function chooseFile(file: File | undefined) {
    if (!file) {
      return;
    }
    const kind = file.type.startsWith('image/')
      ? 'image'
      : file.type.startsWith('video/')
        ? 'video'
        : '';
    if (!kind) {
      setNotice('사진 또는 영상만 첨부할 수 있습니다.');
      return;
    }
    if (file.size > (kind === 'image' ? IMAGE_LIMIT : VIDEO_LIMIT)) {
      setNotice(
        kind === 'image'
          ? '사진은 10MB 이하만 첨부할 수 있습니다.'
          : '영상은 30MB 이하만 첨부할 수 있습니다.',
      );
      return;
    }
    if (attachment) {
      URL.revokeObjectURL(attachment.url);
    }
    const url = URL.createObjectURL(file);
    urls.current.push(url);
    setAttachment({ url, kind, name: file.name, file });
    setNotice('');
  }

  async function sendMessage(text = draft) {
    const body = text.trim();
    if (closed || sending || !live.roomId || (!body && !attachment)) {
      return;
    }
    setSending(true);
    let mediaKind: 'image' | 'video' | undefined;
    let mediaName: string | undefined;
    let preview: LocalPreview | undefined;
    if (attachment) {
      const data = new FormData();
      data.set('file', attachment.file);
      data.set('usage', 'CONSULTATION_ATTACHMENT');
      const uploaded = await uploadMediaFile(data);
      if (!uploaded.ok) {
        setNotice(uploaded.message);
        setSending(false);
        return;
      }
      mediaKind = attachment.kind;
      mediaName = attachment.name;
      preview = { url: attachment.url, kind: attachment.kind };
    }
    const saved = await sendConsultChat({
      roomId: live.roomId,
      text: body,
      mediaKind,
      mediaName,
    });
    setSending(false);
    if (!saved.ok) {
      setNotice(saved.message);
      if (saved.message.includes('종료')) {
        setClosed(true);
      }
      return;
    }
    const savedPreview = preview;
    if (savedPreview) {
      const latest = saved.messages.at(-1);
      if (latest) {
        setPreviews((current) => ({ ...current, [latest.id]: savedPreview }));
      }
    }
    setMessages(saved.messages);
    setNotice('');
    updateDraft('');
    setAttachment(null);
  }

  const vetName = live.vetName || '수의사';

  return (
    <>
      <div ref={scroller} data-chat-scroll className="min-h-0 flex-1 scrollbar-none overflow-y-auto px-4 py-4">
        <div className="flex flex-col gap-1.5">
          <p className="mx-auto mb-2 rounded-full bg-white px-3 py-1 text-[11px] leading-4 text-[#796a70]">
            오늘
          </p>
          {messages.length === 0 ? (
            <p className="mx-auto mb-2 text-xs leading-[18px] text-[#796a70]">
              대화를 시작해 주세요.
            </p>
          ) : null}
          {messages.map((message, index) => (
            <ChatBubbleView
              key={message.id}
              message={message}
              preview={previews[message.id]}
              continued={messages[index - 1]?.from === message.from}
              showTime={messages[index + 1]?.from !== message.from}
              read={
                message.from !== 'me' ||
                messages.slice(index + 1).some((item) => item.from === 'vet')
              }
              vetName={vetName}
            />
          ))}
          {partnerTyping ? <TypingBubble from="vet" vetName={vetName} /> : null}
        </div>
      </div>
      {closed ? (
        <p className="shrink-0 border-t border-[#e4d8d4] px-5 pt-3 pb-4 text-xs leading-5 text-[#8d7266]">
          상담이 종료되어 메시지를 보내거나 상담을 다시 시작할 수 없습니다.
        </p>
      ) : (
        <div data-chat-composer className="shrink-0 border-t border-[#e4d8d4] bg-[#faf6f2] px-3 pt-2 pb-4">
          {attachment ? (
            <div className="mb-2 flex items-center gap-2">
              {attachment.kind === 'image' ? (
                // The preview is a local file the browser has not uploaded.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={attachment.url} alt="" className="h-14 w-14 rounded-xl object-cover" />
              ) : (
                <video src={attachment.url} muted className="h-14 w-14 rounded-xl object-cover" />
              )}
              <p className="min-w-0 flex-1 truncate text-xs leading-[18px] text-[#352c32]">
                {attachment.name}
              </p>
              <button
                type="button"
                aria-label="첨부 취소"
                onClick={() => {
                  URL.revokeObjectURL(attachment.url);
                  setAttachment(null);
                }}
                className="text-xs leading-[18px] font-bold text-[#796a70]"
              >
                취소
              </button>
            </div>
          ) : null}
          {notice ? <p className="mb-2 text-xs leading-[18px] text-[#b14040]">{notice}</p> : null}
          <div className="flex items-center gap-2">
            <label className="flex size-9 shrink-0 cursor-pointer items-center justify-center rounded-full bg-white">
              <ConsultIcon name="icon-plus.svg" alt="" />
              <input
                type="file"
                accept="image/*,video/*"
                aria-label="사진 또는 영상 첨부"
                className="sr-only"
                onChange={(event) => {
                  chooseFile(event.target.files?.[0]);
                  event.target.value = '';
                }}
              />
            </label>
            <input
              name="draftMessage"
              value={draft}
              placeholder="메시지 입력"
              aria-label="메시지 입력"
              onChange={(event) => updateDraft(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter') {
                  event.preventDefault();
                  void sendMessage(event.currentTarget.value);
                }
              }}
              className="h-11 min-w-0 flex-1 rounded-full bg-white px-4 text-sm text-[#352c32] outline-none placeholder:text-[#796a70]"
            />
            <button
              type="button"
              aria-label="메시지 보내기"
              disabled={sending || (!draft.trim() && !attachment)}
              onClick={() => void sendMessage()}
              className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white disabled:opacity-40"
            >
              <ConsultIcon name="icon-send.svg" alt="" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}

function TypingBubble({ from, vetName }: { from: 'me' | 'vet'; vetName: string }) {
  const mine = from === 'me';
  return (
    <div className={`mt-2 flex items-end gap-1.5 ${mine ? 'justify-end' : ''}`} aria-live="polite">
      {mine ? null : (
        <Image
          src={matchedVet.photo}
          alt=""
          width={32}
          height={32}
          className="size-8 shrink-0 rounded-full object-cover"
        />
      )}
      <p
        className={`flex items-center gap-2 px-3.5 py-2 text-sm leading-[22px] ${
          mine
            ? 'rounded-[18px] rounded-br-md bg-[#77565e] text-white'
            : 'rounded-[18px] rounded-bl-md bg-white text-[#352c32]'
        }`}
      >
        <TypingDots />
        <span>{mine ? '작성 중' : `${vetName} 작성 중`}</span>
      </p>
    </div>
  );
}

function TypingDots() {
  return (
    <span className="inline-flex items-end gap-1" aria-hidden="true">
      {[0, 150, 300].map((delay) => (
        <span
          key={delay}
          className="size-1.5 animate-bounce rounded-full bg-current motion-reduce:animate-none"
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </span>
  );
}

function ChatBubbleView({
  message,
  preview,
  continued,
  showTime,
  read,
  vetName,
}: {
  message: ConsultChatView;
  preview?: LocalPreview;
  continued: boolean;
  showTime: boolean;
  read: boolean;
  vetName: string;
}) {
  if (message.from === 'system') {
    return (
      <p className="mx-auto my-2 rounded-full bg-white px-3 py-1 text-[11px] leading-4 text-[#796a70]">
        {message.text}
      </p>
    );
  }
  const mine = message.from === 'me';
  const time = showTime ? (
    <time className="shrink-0 text-[10px] leading-4 text-[#796a70]">{message.time}</time>
  ) : null;
  return (
    <div
      className={`flex items-end gap-1.5 ${mine ? 'justify-end' : ''} ${continued ? '' : 'mt-2'}`}
    >
      {mine ? null : continued ? (
        <span className="size-8 shrink-0" />
      ) : (
        <Image
          src={matchedVet.photo}
          alt=""
          width={32}
          height={32}
          className="size-8 shrink-0 rounded-full object-cover"
        />
      )}
      {mine ? (
        <span className="flex flex-col items-end gap-0.5">
          {showTime ? (
            <span className="text-[10px] leading-4 text-[#796a70]">
              {read ? '읽음' : '안 읽음'}
            </span>
          ) : null}
          {time}
        </span>
      ) : null}
      <div className={`flex max-w-[74%] flex-col ${mine ? 'items-end' : 'items-start'}`}>
        {mine || continued ? null : (
          <span className="mb-1 text-[11px] leading-4 text-[#796a70]">{vetName}</span>
        )}
        {preview?.kind === 'image' ? <ChatImage src={preview.url} /> : null}
        {preview?.kind === 'video' ? (
          <video
            src={preview.url}
            controls
            playsInline
            aria-label="보낸 영상"
            className="max-h-40 w-[168px] rounded-[18px] bg-[#1c1416]"
          />
        ) : null}
        {message.mediaName && !preview ? (
          <p className="rounded-[18px] bg-white px-3.5 py-2 text-xs leading-[18px] text-[#352c32]">
            {message.mediaKind === 'video' ? '영상' : '사진'} · {message.mediaName}
          </p>
        ) : null}
        {message.text ? (
          <p
            className={`px-3.5 py-2 text-sm leading-[22px] break-words ${
              preview || message.mediaName ? 'mt-1' : ''
            } ${
              mine
                ? 'rounded-[18px] rounded-br-md bg-[#77565e] text-white'
                : 'rounded-[18px] rounded-bl-md bg-white text-[#352c32]'
            }`}
          >
            {message.text}
          </p>
        ) : null}
      </div>
      {mine ? null : time}
    </div>
  );
}

function ChatImage({ src }: { src: string }) {
  if (src.startsWith('blob:')) {
    return (
      // The picture stays in this browser session and is not a remote asset.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt="보낸 사진" className="h-[124px] w-[168px] rounded-[18px] object-cover" />
    );
  }
  return (
    <Image
      src={src}
      alt="보낸 사진"
      width={168}
      height={124}
      className="h-[124px] w-[168px] rounded-[18px] object-cover"
    />
  );
}
