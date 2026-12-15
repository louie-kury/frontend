import Link from '@/components/ui/app-link';
import { inquiries, inquiryCategories, inquiryStatusLabel } from '@/domains/my/domain/catalog';
import { FilterLink } from '@/components/molecules/filter-link';
import { FloatingWrite } from '@/components/molecules/floating-write';
import { MyScreen } from '@/components/templates/my-screen';
import { withQuery } from '@/lib/query';
import { Section } from '@/components/ui/section';
import { MyEmpty } from '@/components/molecules/my-empty';
import { Text } from '@/components/ui/type';

export function MyInquiryList({
  notice,
  category,
}: {
  notice?: string;
  category: (typeof inquiryCategories)[number];
}) {
  const items = inquiries.filter((item) => category === '전체' || item.category === category);
  const query = { notice, category: category === '전체' ? '' : category };
  return (
    <MyScreen
      title="1:1 문의"
      lead="최근 1년 문의만 보이고, 임시저장은 3일간 남습니다."
      backHref="/my"
      notice={notice === 'saved' ? '문의를 등록했습니다.' : undefined}
      float={<FloatingWrite href="/my/inquiries/new" label="문의 등록" />}
    >
      <div className="flex gap-2 overflow-x-auto">
        {inquiryCategories.map((item) => (
          <FilterLink
            key={item}
            href={withQuery('/my/inquiries', query, { category: item === '전체' ? '' : item })}
            pressed={category === item}
          >
            {item}
          </FilterLink>
        ))}
      </div>
      {items.length === 0 ? (
        <MyEmpty
          title="등록된 문의가 없습니다."
          body="오른쪽 아래 문의 등록으로 질문을 남겨 주세요."
        />
      ) : (
        items.map((item) => (
          <Link key={item.id} href={`/my/inquiries/${item.id}`}>
            <Section tone="white" className="flex flex-col gap-1 p-4">
              <div className="flex items-center justify-between">
                <Text size="caption" tone="brand">
                  {item.category}
                </Text>
                <Text
                  as="span"
                  size="caption"
                  weight="bold"
                  className="rounded-full bg-[#f7f1ee] px-2 py-0.5 text-[#77565e]"
                >
                  {inquiryStatusLabel[item.status]}
                </Text>
              </div>
              <Text weight="medium" className="truncate">
                {item.title}
              </Text>
              <Text size="caption" tone="muted">
                {item.author} · {item.at}
              </Text>
            </Section>
          </Link>
        ))
      )}
      <Text size="caption" tone="muted">
        최근 1년간 문의내역만 조회 가능합니다. 임시저장한 문의는 3일동안만 보관됩니다.
      </Text>
    </MyScreen>
  );
}
