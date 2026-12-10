import { MyGate } from '@/components/molecules/my-gate';
import { MyLoginLinks } from '@/components/organisms/my-login-links';

export default function LoginLinksPage() {
  return (
    <MyGate>
      <MyLoginLinks />
    </MyGate>
  );
}
