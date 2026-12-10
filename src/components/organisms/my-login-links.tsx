import { LoginToggle } from '@/components/molecules/login-toggle';
import { MyScreen } from '@/components/templates/my-screen';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/type';

const links = [
  { name: '카카오톡', on: true },
  { name: '네이버', on: false },
  { name: '구글', on: false },
];

export function MyLoginLinks() {
  return (
    <MyScreen title="로그인 연동" backHref="/my/settings">
      {links.map((item) => (
        <Section key={item.name} tone="white" className="flex items-center justify-between p-4">
          <Text weight="medium">{item.name}</Text>
          <LoginToggle name={item.name} defaultOn={item.on} />
        </Section>
      ))}
    </MyScreen>
  );
}
