'use client';

import { useState } from 'react';
import Link from '@/components/ui/app-link';
import { useRouter } from 'next/navigation';
import { careRecord, chatMessages } from '@/domains/my/domain/catalog';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { MyRecordCard } from '@/components/molecules/my-record-card';
import { MySort } from '@/components/molecules/my-sort';
import { BottomDrawer } from '@/components/molecules/bottom-drawer';
import { MyScreen } from '@/components/templates/my-screen';
import { myPrimaryClass, mySecondaryClass } from '@/components/atoms/my-field';
import { Text } from '@/components/ui/type';

export function MyConsults() {
  const router = useRouter();
  const [chat, setChat] = useState(false);
  const [again, setAgain] = useState(false);
  const [sort, setSort] = useState('최신 순');
  return (
    <MyScreen title="상담 관리" lead="최근 상담을 다시 보거나, 같은 증상으로 재상담할 수 있습니다.">
      <MySort options={['최신 순', '상담일자 순', '상담시간 순']} value={sort} onChange={setSort} />
      <MyRecordCard record={careRecord} />
      <Link
        href={`/community/share?symptom=${encodeURIComponent(careRecord.symptom)}&method=${encodeURIComponent(shareMethod(careRecord.method))}&date=${encodeURIComponent(careRecord.date)}`}
        className="flex h-12 items-center justify-center rounded-2xl text-sm font-bold text-[#77565e]"
      >
        커뮤니티에 공유
      </Link>
      <div className="grid grid-cols-2 gap-2">
        <button type="button" className={mySecondaryClass} onClick={() => setChat(true)}>
          채팅 상세보기
        </button>
        <Link href="/my/reviews" className={mySecondaryClass}>
          리뷰쓰기
        </Link>
      </div>
      <button type="button" className={myPrimaryClass} onClick={() => setAgain(true)}>
        재상담
      </button>
      <BottomDrawer open={chat} title="채팅" onClose={() => setChat(false)}>
        <div className="flex flex-col gap-3">
          {chatMessages.map((message) => (
            <div key={message.id} className={message.who === '보호자' ? 'self-end text-right' : ''}>
              <Text size="caption" tone="muted">
                {message.who} · {message.at}
              </Text>
              <Text>{message.text}</Text>
            </div>
          ))}
          <Text size="caption" tone="muted">
            상담이 완료된 시점으로 30일까지만 상담 내용이 저장됩니다.
          </Text>
        </div>
      </BottomDrawer>
      <MyConfirm
        open={again}
        title="동일한 증상과 방식으로 실시간 상담을 진행하시겠습니까?"
        confirmLabel="진행"
        cancelLabel="취소"
        onCancel={() => setAgain(false)}
        onConfirm={() => router.push('/consult')}
      />
    </MyScreen>
  );
}

function shareMethod(method: string) {
  if (method.includes('음성')) return '음성 상담';
  if (method.includes('채팅') && !method.includes('화상')) return '채팅 상담';
  return '화상 상담';
}
