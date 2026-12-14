import Link from '@/components/ui/app-link';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { ConsultNav } from '@/components/molecules/consult-nav';
import { Text } from '@/components/ui/type';

export function ConsultPrepHeader({
  background,
  onDark,
  addressLine,
}: {
  background: string;
  onDark: boolean;
  addressLine: string;
}) {
  return (
    <div className={`${background} transition-colors duration-300`}>
      <ConsultNav
        title="실시간 상담 매칭"
        className="bg-transparent"
        titleTone={onDark ? 'white' : 'ink'}
        back={
          <Link href="/" aria-label="뒤로가기" className="flex size-11 items-center justify-center">
            <span className={onDark ? 'brightness-0 invert' : ''}>
              <ConsultIcon name="icon-chevron-left.svg" />
            </span>
          </Link>
        }
      />
      <button
        type="submit"
        name="intent"
        value="open-address"
        className="flex w-full items-center gap-2 px-5 pb-3 text-left"
      >
        <span
          className={`flex size-[18px] shrink-0 items-center justify-center ${onDark ? 'brightness-0 invert' : ''}`}
        >
          <span className="origin-center scale-[0.82]">
            <ConsultIcon name="icon-pin.svg" alt="" />
          </span>
        </span>
        <Text
          as="span"
          size="caption"
          tone={onDark ? 'white' : 'ink'}
          className="min-w-0 flex-1 truncate"
        >
          {addressLine}
        </Text>
        <span
          className={`flex size-4 items-center justify-center overflow-hidden ${onDark ? 'brightness-0 invert' : ''}`}
        >
          <span className="origin-center scale-[0.67]">
            <ConsultIcon name="icon-chevron-down.svg" />
          </span>
        </span>
      </button>
    </div>
  );
}
