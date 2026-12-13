import { ConsultSelectField } from '@/components/molecules/consult-select-field';
import { Section } from '@/components/ui/section';
import { ScreenScroll } from '@/components/ui/screen';
import { Text } from '@/components/ui/type';
import { criteriaOptions, departments, symptomOptions } from '@/domains/consult/domain/catalog';

export function ConsultPrepFields({
  department,
  criteria,
  symptoms,
  fieldError,
  onDepartment,
  onCriteria,
  onSymptom,
}: {
  department: string;
  criteria: string;
  symptoms: string;
  fieldError: string;
  onDepartment: (value: string) => void;
  onCriteria: (value: string) => void;
  onSymptom: (value: string) => void;
}) {
  return (
    <ScreenScroll className="gap-2 px-5 pt-2 pb-2">
      <Section as="div" tone="sheet" className="flex flex-col gap-2.5 p-3">
        <div className="flex gap-3">
          <ConsultSelectField
            label="진료과목 *"
            value={department}
            placeholder="선택"
            options={departments}
            onChange={onDepartment}
          />
          <ConsultSelectField
            label="추천 기준 *"
            value={criteria}
            placeholder="선택"
            options={criteriaOptions}
            onChange={onCriteria}
          />
        </div>
        <ConsultSelectField
          label="증상 *"
          value={symptoms}
          placeholder="증상을 선택해주세요"
          options={symptomOptions}
          onChange={onSymptom}
        />
      </Section>
      {fieldError ? (
        <Text size="caption" tone="danger">
          {fieldError}
        </Text>
      ) : null}
    </ScreenScroll>
  );
}
