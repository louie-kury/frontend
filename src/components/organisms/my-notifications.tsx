import { notificationItems } from '@/domains/my/domain/catalog';
import { SettingSwitch } from '@/components/molecules/setting-switch';
import { MyScreen } from '@/components/templates/my-screen';
import { Text } from '@/components/ui/type';

export function MyNotifications() {
  return (
    <MyScreen title="알림설정" lead="필요한 알림만 켜 두면 됩니다." backHref="/my/settings">
      <div className="overflow-hidden rounded-[22px] border border-[#eadfd9] bg-white">
        {notificationItems.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3 border-b border-[#f3ebe7] px-4 py-4 last:border-b-0"
          >
            <div className="min-w-0">
              <Text weight="medium">{item.label}</Text>
              <Text size="caption" tone="muted">
                {item.hint}
              </Text>
            </div>
            <SettingSwitch label={item.label} />
          </div>
        ))}
      </div>
    </MyScreen>
  );
}
