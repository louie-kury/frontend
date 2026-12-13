import { MyGate } from '@/components/molecules/my-gate';
import { MyConsults } from '@/components/organisms/my-consults';

export default function ConsultsPage() {
  return (
    <MyGate>
      <MyConsults />
    </MyGate>
  );
}
