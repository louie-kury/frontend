import { myInputClass, myLabelClass } from '@/components/atoms/my-field';

const limit = 40;

export function BoardTitleField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="flex flex-col gap-1">
      <span className={myLabelClass}>* 제목</span>
      <input
        name="title"
        value={value}
        maxLength={limit}
        onChange={(event) => onChange(event.target.value)}
        placeholder="제목을 입력해주세요."
        className={myInputClass}
      />
    </label>
  );
}
