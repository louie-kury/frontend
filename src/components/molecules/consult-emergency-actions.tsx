import Link from '@/components/ui/app-link';
import { emergencyPhoneHref } from '@/domains/consult/domain/emergencyCenter';

const emergencyActionClass =
  'flex h-14 w-full items-center justify-center rounded-2xl bg-[#b14040] text-[15px] leading-[22px] font-bold text-white';

const shareActionClass =
  'flex h-12 w-full items-center justify-center rounded-2xl bg-white text-[15px] leading-[22px] font-bold text-[#77565e] disabled:text-[#796a70]';

export function ConsultEmergencyActions({
  background,
  centerName,
  phone,
  shareState,
  busy = false,
  onShare,
}: {
  background: string;
  centerName: string;
  phone: string;
  shareState: '' | 'sending' | 'sent' | 'blocked';
  busy?: boolean;
  onShare: () => void;
}) {
  return (
    <div
      className={`relative z-10 w-full shrink-0 overflow-hidden rounded-t-[28px] shadow-[0_-12px_28px_-10px_rgba(42,36,34,0.38)] transition-colors duration-300 ${background}`}
    >
      <div className="flex flex-col gap-2 px-5 pt-4 pb-5">
        <button
          type="button"
          onClick={onShare}
          disabled={busy || shareState === 'sending' || shareState === 'sent'}
          className={shareActionClass}
        >
          {shareState === 'sending'
            ? '위치 확인 중'
            : shareState === 'sent'
              ? '위치를 전달했어요'
              : '내 위치 전달'}
        </button>
        <Link
          href={emergencyPhoneHref(phone)}
          aria-label={`${centerName} 전화 연결`}
          className={emergencyActionClass}
        >
          전화 연결
        </Link>
      </div>
    </div>
  );
}
