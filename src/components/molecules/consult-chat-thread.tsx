'use client';

import { useEffect, useRef, useState, type MouseEvent } from 'react';
import Image from 'next/image';
import { parseConsultMessages, type ConsultDraft } from '@/domains/consult/domain/model';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { matchedVet } from '@/domains/consult/domain/catalog';

const IMAGE_LIMIT = 10 * 1024 * 1024;
const VIDEO_LIMIT = 30 * 1024 * 1024;

type ChatMessage = {
  key: string;
  from: 'me' | 'vet';
  time: string;
  text?: string;
  image?: string;
  video?: string;
};

export function ConsultChatThread({ state }: { state: ConsultDraft }) {
  const scroller = useRef<HTMLDivElement>(null);
  const urls = useRef<string[]>([]);
  const typingTimer = useRef<number | undefined>(undefined);
  const [draft, setDraft] = useState('');
  const [attachment, setAttachment] = useState<{
    url: string;
    kind: 'image' | 'video';
    name: string;
  } | null>(null);
  const [media, setMedia] = useState<ChatMessage[]>([]);
  const [notice, setNotice] = useState('');
  const [selfTyping, setSelfTyping] = useState(false);
  const [vetTyping, setVetTyping] = useState(false);
  const [unreadKey, setUnreadKey] = useState<string | null>(null);
  const previousCount = useRef(parseConsultMessages(state.extraMessages).length);
  const previousSeq = useRef(state.seq);
  const messages = [...storedMessages(state), ...media];

  useEffect(() => {
    const node = scroller.current;
    if (node) {
      node.scrollTop = node.scrollHeight;
    }
  }, [messages.length, selfTyping, vetTyping, attachment]);

  useEffect(() => {
    const count = parseConsultMessages(state.extraMessages).length;
    if (count > previousCount.current) {
      const latest = storedMessages(state)
        .filter((message) => message.from === 'me')
        .at(-1);
      if (latest) {
        markOutgoing(latest.key, setUnreadKey, setVetTyping);
      }
    }
    previousCount.current = count;
    if (state.seq !== previousSeq.current) {
      setDraft('');
      previousSeq.current = state.seq;
    }
  }, [state]);

  useEffect(() => {
    const owned = urls.current;
    return () => {
      owned.forEach((url) => URL.revokeObjectURL(url));
    };
  }, []);

  function updateDraft(value: string) {
    setDraft(value);
    window.clearTimeout(typingTimer.current);
    if (!value.trim()) {
      setSelfTyping(false);
      return;
    }
    setSelfTyping(true);
    typingTimer.current = window.setTimeout(() => setSelfTyping(false), 1200);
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
    setAttachment({ url, kind, name: file.name });
    setNotice('');
  }

  function sendAttachment(event: MouseEvent<HTMLButtonElement>) {
    if (!attachment) {
      return;
    }
    event.preventDefault();
    const key = `media-${Date.now()}`;
    setMedia((current) => [
      ...current,
      {
        key,
        from: 'me',
        time: clockLabel(),
        text: draft.trim() || undefined,
        image: attachment.kind === 'image' ? attachment.url : undefined,
        video: attachment.kind === 'video' ? attachment.url : undefined,
      },
    ]);
    markOutgoing(key, setUnreadKey, setVetTyping);
    updateDraft('');
    setAttachment(null);
    setSelfTyping(false);
  }

  const typing = vetTyping ? 'vet' : selfTyping && draft.trim() ? 'me' : '';

  return (
    <>
      <div ref={scroller} className="min-h-0 flex-1 scrollbar-none overflow-y-auto px-4 py-4">
        <div className="flex flex-col gap-1.5">
          <p className="mx-auto mb-2 rounded-full bg-white px-3 py-1 text-[11px] leading-4 text-[#796a70]">
            오늘
          </p>
          {messages.map((message, index) => (
            <ChatBubbleView
              key={message.key}
              message={message}
              continued={messages[index - 1]?.from === message.from}
              showTime={messages[index + 1]?.from !== message.from}
              read={message.from !== 'me' || message.key !== unreadKey}
            />
          ))}
          {typing ? <TypingBubble from={typing} /> : null}
        </div>
      </div>
      <div className="shrink-0 border-t border-[#e4d8d4] bg-[#faf6f2] px-3 pt-2 pb-4">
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
            className="h-11 min-w-0 flex-1 rounded-full bg-white px-4 text-sm text-[#352c32] outline-none placeholder:text-[#796a70]"
          />
          <button
            type="submit"
            name="intent"
            value="send"
            aria-label="메시지 보내기"
            disabled={!draft.trim() && !attachment}
            onClick={sendAttachment}
            className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white disabled:opacity-40"
          >
            <ConsultIcon name="icon-send.svg" alt="" />
          </button>
        </div>
      </div>
    </>
  );
}

function storedMessages(state: ConsultDraft): ChatMessage[] {
  return [
    { key: 'seed-photo', from: 'me', time: '오전 11:11', image: '/consult/chat-photo.png' },
    { key: 'seed-text', from: 'me', time: '오전 11:11', text: '상태 사진보냅니다.' },
    { key: 'seed-reply', from: 'vet', time: '오전 11:12', text: '감사합니다.' },
    ...parseConsultMessages(state.extraMessages).map((message, index) => ({
      key: `saved-${index}-${message.time}`,
      from: message.from,
      time: message.time,
      text: message.text,
    })),
  ];
}

function markOutgoing(
  key: string,
  setUnreadKey: (value: string) => void,
  setVetTyping: (value: boolean) => void,
) {
  setUnreadKey(key);
  setVetTyping(true);
  window.setTimeout(() => {
    setVetTyping(false);
    setUnreadKey('');
  }, 1400);
}

function clockLabel() {
  return new Intl.DateTimeFormat('ko-KR', { hour: 'numeric', minute: '2-digit' }).format(
    new Date(),
  );
}

function TypingBubble({ from }: { from: 'me' | 'vet' }) {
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
        <span>{mine ? '작성 중' : `${matchedVet.name} 작성 중`}</span>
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
  continued,
  showTime,
  read,
}: {
  message: ChatMessage;
  continued: boolean;
  showTime: boolean;
  read: boolean;
}) {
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
          <span className="mb-1 text-[11px] leading-4 text-[#796a70]">{matchedVet.name}</span>
        )}
        {message.image ? <ChatImage src={message.image} /> : null}
        {message.video ? (
          <video
            src={message.video}
            controls
            playsInline
            aria-label="보낸 영상"
            className="max-h-40 w-[168px] rounded-[18px] bg-[#1c1416]"
          />
        ) : null}
        {message.text ? (
          <p
            className={`px-3.5 py-2 text-sm leading-[22px] break-words ${
              message.image || message.video ? 'mt-1' : ''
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
