'use client';

import { ConsultSubmitButton } from '@/components/atoms/consult-submit-button';
import { SegmentedControl, segmentItemClass } from '@/components/ui/segmented-control';
import type { ConsultUrgency } from '@/domains/consult/domain/model';

export function ConsultUrgencySwitch({
  urgency,
  emergencyBusy,
  onNormal,
  onEmergency,
}: {
  urgency: ConsultUrgency;
  emergencyBusy: boolean;
  onNormal: () => void;
  onEmergency: () => void;
}) {
  return (
    <div className="px-5 pt-6">
      <SegmentedControl label="상담 유형" columns={2} tone="consult">
        <UrgencySubmit
          label="일반"
          hint="수의사 매칭"
          selected={urgency === 'normal'}
          onClick={onNormal}
          tone="ink"
        />
        <UrgencyButton
          label="응급"
          hint="가까운 병원"
          selected={urgency === 'emergency'}
          busy={emergencyBusy}
          onSelect={onEmergency}
          tone="alert"
        />
      </SegmentedControl>
    </div>
  );
}

function UrgencySubmit({
  label,
  hint,
  selected,
  onClick,
  tone,
}: {
  label: string;
  hint: string;
  selected: boolean;
  onClick: () => void;
  tone: 'ink' | 'alert';
}) {
  const content = <UrgencyLabel label={label} hint={hint} />;
  return (
    <ConsultSubmitButton
      intent="set-urgency:normal"
      pendingLabel={content}
      pressed={selected}
      onClick={onClick}
      className={segmentItemClass(selected, selected ? tone : 'ink', 'stack')}
    >
      {content}
    </ConsultSubmitButton>
  );
}

function UrgencyButton({
  label,
  hint,
  selected,
  busy,
  onSelect,
  tone,
}: {
  label: string;
  hint: string;
  selected: boolean;
  busy: boolean;
  onSelect: () => void;
  tone: 'ink' | 'alert';
}) {
  return (
    <button
      type="button"
      aria-pressed={selected}
      aria-busy={busy}
      disabled={busy}
      onClick={onSelect}
      className={segmentItemClass(selected, selected ? tone : 'ink', 'stack')}
    >
      <UrgencyLabel label={label} hint={hint} />
    </button>
  );
}

function UrgencyLabel({ label, hint }: { label: string; hint: string }) {
  return (
    <>
      <span className="text-sm leading-4 font-medium">{label}</span>
      <span className="text-[11px] leading-[13px] text-mute">{hint}</span>
    </>
  );
}
