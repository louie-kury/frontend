import { settingsGroups } from '@/domains/my/domain/catalog';
import { MyMenuGroup, MyMenuLink } from '@/components/molecules/my-menu-link';
import { MyScreen } from '@/components/templates/my-screen';
import { Text } from '@/components/ui/type';

const notices: Record<string, string> = {
  password: '비밀번호를 변경했습니다.',
};

export function MySettings({ notice }: { notice?: string }) {
  return (
    <MyScreen
      title="설정"
      lead="계정, 알림, 약관을 한곳에서 바꿉니다."
      notice={notice ? notices[notice] : undefined}
    >
      <div className="flex items-center justify-between rounded-[22px] border border-[#eadfd9] bg-white px-4 py-4">
        <div>
          <Text weight="medium">버전정보</Text>
          <Text size="caption" tone="muted">
            최신 버전 사용 중
          </Text>
        </div>
        <Text weight="bold">0.05</Text>
      </div>
      {settingsGroups.map((group) => (
        <MyMenuGroup key={group.title} title={group.title}>
          {group.items.map((item) => (
            <MyMenuLink
              key={item.href}
              href={item.href}
              label={item.label}
              hint={item.hint}
              tone={item.href.endsWith('/withdraw') ? 'danger' : 'ink'}
            />
          ))}
        </MyMenuGroup>
      ))}
    </MyScreen>
  );
}
