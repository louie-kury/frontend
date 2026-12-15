import { faqs, inquiryCategories } from '@/domains/my/domain/catalog';
import { myInputClass } from '@/components/atoms/my-field';
import { FilterLink } from '@/components/molecules/filter-link';
import { MyScreen } from '@/components/templates/my-screen';
import { withQuery } from '@/lib/query';
import { Section } from '@/components/ui/section';
import { MyEmpty } from '@/components/molecules/my-empty';
import { Text } from '@/components/ui/type';

export function MyFaq({
  keyword,
  category,
}: {
  keyword: string;
  category: (typeof inquiryCategories)[number];
}) {
  const items = faqs.filter((item) => {
    const inCategory = category === '전체' || item.category === category;
    const text = `${item.title} ${item.body}`;
    return inCategory && (!keyword || text.includes(keyword));
  });
  return (
    <MyScreen title="FAQ" lead="질문을 누르면 답변이 열립니다.">
      <form action="/my/faq" className="flex gap-2">
        <input
          name="q"
          defaultValue={keyword}
          placeholder="제목, 내용을 검색하세요."
          aria-label="제목, 내용을 검색하세요."
          className={myInputClass}
        />
        {category !== '전체' ? <input type="hidden" name="category" value={category} /> : null}
        <button
          type="submit"
          className="shrink-0 rounded-xl bg-[#4e3b3d] px-4 text-sm font-bold text-white"
        >
          검색
        </button>
      </form>
      <div className="flex scrollbar-none gap-2 overflow-x-auto">
        {inquiryCategories.map((item) => (
          <FilterLink
            key={item}
            href={withQuery('/my/faq', { q: keyword }, { category: item === '전체' ? '' : item })}
            pressed={category === item}
          >
            {item}
          </FilterLink>
        ))}
      </div>
      {items.length === 0 ? (
        <MyEmpty
          title="검색된 FAQ가 없습니다."
          body="다른 단어로 찾아보거나 1:1 문의를 남겨 주세요."
        />
      ) : null}
      {items.map((item) => (
        <Section key={item.id} tone="white" className="border border-[#eadfd9] p-4">
          <details className="group">
            <summary className="flex cursor-pointer list-none items-start justify-between gap-3 [&::-webkit-details-marker]:hidden">
              <span>
                <Text size="caption" tone="brand">
                  {item.category}
                </Text>
                <Text weight="medium">{item.title}</Text>
              </span>
              <Text as="span" size="caption" tone="brand" className="shrink-0 group-open:hidden">
                열기
              </Text>
              <Text
                as="span"
                size="caption"
                tone="muted"
                className="hidden shrink-0 group-open:inline"
              >
                접기
              </Text>
            </summary>
            <div className="mt-3">
              <Text size="caption" weight="bold">
                답변
              </Text>
              <Text size="caption">{item.body}</Text>
            </div>
          </details>
        </Section>
      ))}
    </MyScreen>
  );
}
