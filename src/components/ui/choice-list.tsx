import { ConsultSubmitButton } from '@/components/atoms/consult-submit-button';
import { secondaryActionClass } from '@/components/ui/action-button';

export function ChoiceList({
  options,
  onPick,
  intentFor,
}: {
  options: string[];
  onPick?: () => void;
  intentFor: (value: string) => string;
}) {
  return (
    <div className="flex flex-col gap-3">
      {options.map((label) => (
        <ConsultSubmitButton
          key={label}
          intent={intentFor(label)}
          pendingLabel={label}
          onClick={onPick}
          className={secondaryActionClass}
        >
          {label}
        </ConsultSubmitButton>
      ))}
    </div>
  );
}
