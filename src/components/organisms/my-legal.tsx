import { MyScreen } from '@/components/templates/my-screen';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/type';

export function MyLegal({
  title,
  heading,
  body,
}: {
  title: string;
  heading: string;
  body: string;
}) {
  return (
    <MyScreen title={title} lead="아래로 내려 내용을 확인합니다." backHref="/my/settings">
      <Section
        tone="white"
        className="flex max-h-[28rem] flex-col gap-3 overflow-y-auto border border-[#eadfd9] p-4"
      >
        <Text weight="bold">{heading}</Text>
        <Text size="caption">{body}</Text>
      </Section>
    </MyScreen>
  );
}
