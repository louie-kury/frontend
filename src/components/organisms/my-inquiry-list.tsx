import Link from '@/components/ui/app-link';
import { inquiries, inquiryCategories, inquiryStatusLabel } from '@/domains/my/domain/catalog';
import { FilterLink } from '@/components/molecules/filter-link';
import { FloatingWrite } from '@/components/molecules/floating-write';
import { MyScreen } from '@/components/templates/my-screen';
import { withQuery } from '@/lib/query';
import { Section } from '@/components/ui/section';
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
        <Text className="py-16 text-center">등록된 문의가 없습니다.</Text>
      ) : (
        items.map((item) => (
          <Link key={item.id} href={`/my/inquiries/${item.id}`}>
            <Section tone="white" className="flex flex-col gap-1 p-4">
              <div className="flex items-center justify-between">
                <Text size="caption" tone="brand">
                  {item.category}
                </Text>
                <Text size="caption" tone="muted">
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
