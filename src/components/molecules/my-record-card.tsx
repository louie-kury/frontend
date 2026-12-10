import { myCardClass } from '@/components/atoms/my-field';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/type';

type ConsultSummary = {
  pet: string;
  date: string;
  time: string;
  method: string;
  symptom: string;
  clinic: string;
  vet: string;
};

export function MyRecordCard({ record }: { record: ConsultSummary }) {
  return (
    <Section tone="white" className={`${myCardClass} flex flex-col gap-2 p-4`}>
      <Text weight="bold">{record.pet}</Text>
      <Fact label="상담일자" value={record.date} />
      <Fact label="상담시간" value={record.time} />
      <Fact label="상담방식" value={record.method} />
      <Fact label="증상" value={record.symptom} />
      <Fact label="병원명" value={record.clinic} />
      <Fact label="수의사 명" value={record.vet} />
    </Section>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex gap-2">
      <Text as="span" size="caption" tone="muted" className="w-16 shrink-0">
        {label}
      </Text>
      <Text as="span" size="caption">
        {value}
      </Text>
    </div>
  );
}
