import { notificationItems } from '@/domains/my/domain/catalog';
import { SettingSwitch } from '@/components/molecules/setting-switch';
import { MyScreen } from '@/components/templates/my-screen';
import { Section } from '@/components/ui/section';
import { Text } from '@/components/ui/type';

export function MyNotifications() {
  return (
    <MyScreen title="알림설정" backHref="/my/settings">
      {notificationItems.map((item) => (
        <Section key={item.id} tone="white" className="flex items-center justify-between gap-3 p-4">
          <div>
            <Text weight="medium">{item.label}</Text>
            <Text size="caption" tone="muted">
              {item.hint}
            </Text>
          </div>
          <SettingSwitch label={item.label} />
        </Section>
      ))}
    </MyScreen>
  );
}
