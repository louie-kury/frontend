import { NotificationInbox } from '@/components/organisms/notification-inbox';
import { MyScreen } from '@/components/templates/my-screen';

export default function NotificationInboxPage() {
  return (
    <MyScreen title="알림함" backHref="/">
      <NotificationInbox />
    </MyScreen>
  );
}
