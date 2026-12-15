import { ConsultSelectField } from '@/components/molecules/consult-select-field';
import { Section } from '@/components/ui/section';
import { ScreenScroll } from '@/components/ui/screen';
import { Text } from '@/components/ui/type';
import { criteriaOptions } from '@/domains/consult/domain/catalog';

export function ConsultPrepFields({
  department,
  criteria,
  symptoms,
  departments,
  symptomChoices,
  memo,
  fieldError,
  onDepartment,
  onCriteria,
  onSymptom,
  onMemo,
}: {
  department: string;
  criteria: string;
  symptoms: string;
  departments: readonly string[];
  symptomChoices: readonly string[];
  memo: string;
  fieldError: string;
  onDepartment: (value: string) => void;
  onCriteria: (value: string) => void;
  onSymptom: (value: string) => void;
  onMemo: (value: string) => void;
}) {
  return (
    <ScreenScroll className="gap-2 px-5 pt-2 pb-2">
      <Section as="div" tone="sheet" className="flex flex-col gap-2.5 p-3">
        <div className="flex gap-3">
          <ConsultSelectField
            label="진료과목"
            value={department}
            placeholder="전체"
            options={departments}
            onChange={onDepartment}
          />
          <ConsultSelectField
            label="추천 기준"
            value={criteria}
            placeholder="거리순"
            options={criteriaOptions}
            onChange={onCriteria}
          />
        </div>
        {symptomChoices.length > 0 ? (
          <ConsultSelectField
            label="증상 *"
            value={symptoms}
            placeholder="증상을 선택해주세요"
            options={symptomChoices}
            onChange={onSymptom}
          />
        ) : (
          <label className="flex flex-col gap-1">
            <span className="text-[13px] leading-5 text-ink">증상 메모 *</span>
            <textarea
              name="symptoms"
              value={memo}
              maxLength={200}
              rows={3}
              placeholder="증상을 메모로 적어 주세요"
              onChange={(event) => onMemo(event.target.value)}
              className="w-full resize-none rounded-xl border border-[#e6d8d2] bg-white px-3 py-2 text-sm text-ink outline-none"
            />
          </label>
        )}
      </Section>
      {fieldError ? (
        <Text size="caption" tone="danger">
          {fieldError}
        </Text>
      ) : null}
    </ScreenScroll>
  );
}
