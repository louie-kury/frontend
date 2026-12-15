import { NotificationInbox } from '@/components/organisms/notification-inbox';
import { MyScreen } from '@/components/templates/my-screen';

export default function NotificationInboxPage() {
  return (
    <MyScreen title="알림함" lead="예약, 글, 문의에서 도착한 알림입니다." backHref="/">
      <NotificationInbox />
    </MyScreen>
  );
}
