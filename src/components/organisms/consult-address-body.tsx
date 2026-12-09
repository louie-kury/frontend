import type { ConsultDraft } from '@/domains/consult/domain/model';
import { ConsultIcon } from '@/components/atoms/consult-icon';
import { ConsultAddressFinder } from '@/components/molecules/consult-address-finder';
import { ConsultCurrentLocationButton } from '@/components/molecules/consult-current-location-button';
import { Section } from '@/components/ui/section';
import { ScreenScroll } from '@/components/ui/screen';
import { Heading, Text } from '@/components/ui/type';
import { recentAddressSeed } from '@/domains/consult/domain/catalog';

export function ConsultAddressBody({ state }: { state: ConsultDraft }) {
  const recentIds = state.recentIds.split(',').filter(Boolean);
  const recents = recentAddressSeed.filter((item) => recentIds.includes(item.id));

  return (
    <ScreenScroll className="gap-4 px-5 py-4">
      <Heading>어디에서 상담하시나요?</Heading>
      <ConsultAddressFinder />
      <ConsultCurrentLocationButton />
      <div className="flex items-center gap-2">
        <Text size="body" weight="medium" className="min-w-0 flex-1">
          최근 내역
        </Text>
        <button type="submit" name="intent" value="clear-recent">
          <Text as="span" size="caption" tone="muted">
            전체 삭제
          </Text>
        </button>
      </div>
      {recents.map((item) => {
        const current = item.id === state.addressId || (item.current && state.addressId === 'home');
        return (
          <Section key={item.id} as="div" tone="recent" className="flex items-center gap-3 p-4">
            <button
              type="submit"
              name="intent"
              value={`pick-address:${item.id}`}
              className="flex min-w-0 flex-1 items-center gap-3 text-left"
            >
              <ConsultIcon name="icon-pin.svg" alt="" />
              <span className="min-w-0 flex-1">
                <Text as="span" size="body" weight="medium" className="block">
                  {item.name}
                </Text>
                <Text as="span" size="caption" tone="muted" className="mt-1.5 block">
                  {item.line}
                </Text>
                {current ? (
                  <Text as="span" size="caption" tone="brand" className="mt-1 block">
                    현재 설정된 주소
                  </Text>
                ) : null}
              </span>
            </button>
            {item.id === 'home' ? null : (
              <button
                type="submit"
                name="intent"
                value={`remove-recent:${item.id}`}
                aria-label={`${item.name} 삭제`}
              >
                <ConsultIcon name="icon-close.svg" alt="" />
              </button>
            )}
          </Section>
        );
      })}
    </ScreenScroll>
  );
}
