import { myInputClass, myLabelClass } from '@/components/atoms/my-field';

export function BoardComposerFields({
  category,
  onPickCategory,
}: {
  category: string;
  onPickCategory: () => void;
}) {
  return (
    <div className="flex flex-col gap-1">
      <span className={myLabelClass}>* 카테고리</span>
      <button
        type="button"
        onClick={onPickCategory}
        className={`${myInputClass} text-left ${category ? '' : 'text-[#a8989c]'}`}
      >
        {category || '카테고리 선택'}
      </button>
    </div>
  );
}
