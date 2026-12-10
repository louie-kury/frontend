import { MyGate } from '@/components/molecules/my-gate';
import { MyLocationSetting } from '@/components/organisms/my-location-setting';

export default function LocationSettingPage() {
  return (
    <MyGate>
      <MyLocationSetting />
    </MyGate>
  );
}
