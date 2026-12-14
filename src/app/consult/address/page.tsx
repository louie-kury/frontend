import Link from '@/components/ui/app-link';
import { submitConsultAddress } from '@/domains/consult/interface/actions';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { ConsultAddressBody } from '@/components/organisms/consult-address-body';
import { ConsultScreen } from '@/components/templates/consult-screen';
import { ScreenForm } from '@/components/ui/screen';
import { readConsultDraft } from '@/domains/consult/application/consultService';

export default async function ConsultAddressPage() {
  const draft = await readConsultDraft();

  return (
    <ScreenForm action={submitConsultAddress}>
      <ConsultScreen
        title="주소 설정"
        back={
          <Link
            href="/consult"
            aria-label="뒤로가기"
            className="flex size-11 items-center justify-center"
          >
            <ConsultIcon name="icon-chevron-left.svg" />
          </Link>
        }
      >
        <ConsultAddressBody state={draft} />
      </ConsultScreen>
    </ScreenForm>
  );
}
