import { faqs, inquiryCategories } from '@/domains/my/domain/catalog';
import { myInputClass } from '@/components/atoms/my-field';
import { FilterLink } from '@/components/molecules/filter-link';
import { MyScreen } from '@/components/templates/my-screen';
import { withQuery } from '@/lib/query';
import { Section } from '@/components/ui/section';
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
    <MyScreen title="FAQ">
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
      <div className="flex gap-2 overflow-x-auto">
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
        <Text className="py-16 text-center">검색된 FAQ가 없습니다.</Text>
      ) : null}
      {items.map((item) => (
        <Section key={item.id} tone="white" className="p-4">
          <details>
            <summary className="cursor-pointer">
              <Text size="caption" tone="brand">
                {item.category}
              </Text>
              <Text weight="medium">{item.title}</Text>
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
