import { LoginToggle } from '@/components/molecules/login-toggle';
import { MyScreen } from '@/components/templates/my-screen';
import { Text } from '@/components/ui/type';

const links = [
  { name: '카카오톡', on: true },
  { name: '네이버', on: false },
  { name: '구글', on: false },
];

export function MyLoginLinks() {
  return (
    <MyScreen
      title="로그인 연동"
      lead="켜 둔 계정으로도 로그인할 수 있습니다."
      backHref="/my/settings"
    >
      <div className="overflow-hidden rounded-[22px] border border-[#eadfd9] bg-white">
        {links.map((item) => (
          <div
            key={item.name}
            className="flex items-center justify-between gap-3 border-b border-[#f3ebe7] px-4 py-4 last:border-b-0"
          >
            <Text weight="medium">{item.name}</Text>
            <LoginToggle name={item.name} defaultOn={item.on} />
          </div>
        ))}
      </div>
    </MyScreen>
  );
}
