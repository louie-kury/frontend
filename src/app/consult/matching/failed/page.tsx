import Link from '@/components/ui/app-link';
import { rematchConsult, stopConsultMatch } from '@/domains/consult/interface/actions';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { ConsultProgressButton } from '@/components/atoms/consult-progress-button';
import { ConsultMatchFailedMark } from '@/components/atoms/consult-status-mark';
import { ConsultScreen } from '@/components/templates/consult-screen';
import { ScreenForm } from '@/components/ui/screen';
import { Heading, Text } from '@/components/ui/type';
import { readConsultDraft } from '@/domains/consult/application/consultService';

const matchSecondarySplitClass =
  'flex h-12 flex-1 items-center justify-center rounded-[13px] border border-[#e6d8d2] bg-white text-[15px] font-medium text-[#4e3b3d] shadow-none';

export default async function ConsultMatchFailedPage() {
  const draft = await readConsultDraft();

  return (
    <ScreenForm action={rematchConsult}>
      <ConsultScreen
        title="수의사 매칭"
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
        <div className="flex min-h-0 flex-1 flex-col px-6 pt-8 pb-6">
          <div className="flex flex-1 flex-col items-center justify-center text-center">
            <ConsultMatchFailedMark />
            <Heading className="mt-6">매칭에 실패했습니다</Heading>
            <Text size="body" tone="muted" className="mt-2 max-w-[260px]">
              {draft.fieldError || '지금 연결할 수 있는 수의사가 없습니다. 다시 찾아볼까요?'}
            </Text>
          </div>
          <div className="flex w-full gap-2">
            <ConsultProgressButton layout="split">재매칭</ConsultProgressButton>
            <button
              type="submit"
              formAction={stopConsultMatch}
              className={matchSecondarySplitClass}
            >
              취소
            </button>
          </div>
        </div>
      </ConsultScreen>
    </ScreenForm>
  );
}
