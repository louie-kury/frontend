import { MyGate } from '@/components/molecules/my-gate';
import { MyNotifications } from '@/components/organisms/my-notifications';

export default function NotificationsPage() {
  return (
    <MyGate>
      <MyNotifications />
    </MyGate>
  );
}
