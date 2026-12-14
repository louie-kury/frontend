import Link from '@/components/ui/app-link';
import { myPointBalance, pointPurchases, pointUses } from '@/domains/my/domain/catalog';
import { SegmentLink } from '@/components/molecules/segment-link';
import { MyScreen } from '@/components/templates/my-screen';
import { myCardClass, myPrimaryClass } from '@/components/atoms/my-field';
import { withQuery } from '@/lib/query';
import { Section } from '@/components/ui/section';
import { SegmentedControl } from '@/components/ui/segmented-control';
import { Text } from '@/components/ui/type';

const notices: Record<string, string> = {
  charged: '포인트를 충전했습니다.',
  refund: '환불 신청을 접수했습니다.',
};

export function MyPoints({ notice, tab }: { notice?: string; tab: 'buy' | 'use' }) {
  const query = { notice, tab };
  return (
    <MyScreen title="포인트" notice={notice ? notices[notice] : undefined}>
      <section className="rounded-[24px] bg-[#77565e] px-5 py-5 text-white">
        <Text as="p" size="caption" tone="whiteMuted">
          보유 포인트
        </Text>
        <p className="mt-1 text-[28px] leading-9 font-bold">{myPointBalance}</p>
      </section>
      <SegmentedControl label="포인트 내역" columns={2}>
        <SegmentLink href={withQuery('/my/points', query, { tab: 'buy' })} pressed={tab === 'buy'}>
          구매내역
        </SegmentLink>
        <SegmentLink href={withQuery('/my/points', query, { tab: 'use' })} pressed={tab === 'use'}>
          사용내역
        </SegmentLink>
      </SegmentedControl>
      <Text size="caption" tone="muted">
        {tab === 'buy' ? '최근 1개월' : '전체'}
      </Text>
      {tab === 'buy'
        ? pointPurchases.map((item) => (
            <Section
              key={item.id}
              tone="white"
              className={`${myCardClass} flex items-center justify-between p-4`}
            >
              <div>
                <Text weight="bold">{item.title}</Text>
                <Text size="caption" tone="muted">
                  {item.date}
                </Text>
              </div>
              <div className="text-right">
                <Text weight="bold">{item.amount}</Text>
                <Link href="/my/points/refund" className="text-xs font-bold text-[#4e3b3d]">
                  환불하기
                </Link>
              </div>
            </Section>
          ))
        : pointUses.map((item) => (
            <Section
              key={item.id}
              tone="white"
              className={`${myCardClass} flex flex-col gap-1 p-4`}
            >
              <div className="flex items-start justify-between">
                <Text weight="bold">{item.place}</Text>
                <Text weight="bold">{item.amount}</Text>
              </div>
              <Text size="caption" tone="muted">
                {item.at}
              </Text>
              <Text size="caption">
                상담방식: {item.method} ({item.duration})
              </Text>
              <Link href="/my/points/refund" className="text-xs font-bold text-[#4e3b3d]">
                환불하기
              </Link>
            </Section>
          ))}
      <Link href="/my/points/charge" className={myPrimaryClass}>
        포인트 추가 구매
      </Link>
    </MyScreen>
  );
}
