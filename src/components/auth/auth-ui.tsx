import type { ReactNode } from 'react';
import { SignupSubmitButton } from '@/components/atoms/signup-submit-button';
import { AuthIcon } from '@/components/auth/auth-icon';

export function AuthHeader({
  title,
  onBack,
  backSubmit = false,
}: {
  title: string;
  onBack?: () => void;
  backSubmit?: boolean;
}) {
  return (
    <header className="flex h-12 shrink-0 items-center gap-2 px-6">
      {backSubmit ? (
        <SignupSubmitButton
          intent="back"
          ariaLabel="뒤로가기"
          pendingLabel="이동"
          className="flex size-11 items-center justify-center"
        >
          <AuthIcon name="chevron-left" width={24} height={24} alt="" />
        </SignupSubmitButton>
      ) : (
        <button
          type="button"
          aria-label="뒤로가기"
          onClick={onBack}
          className="flex size-11 items-center justify-center"
        >
          <AuthIcon name="chevron-left" width={24} height={24} alt="" />
        </button>
      )}
      <p className="flex-1 text-center text-sm leading-[22px] font-medium text-[#4e3b3d]">
        {title}
      </p>
      <p className="text-[22px] leading-none font-bold text-[#4e3b3d]">PawInTalk</p>
    </header>
  );
}

export function StepProgress({
  label,
  current,
  total = 4,
  continuous = false,
}: {
  label: string;
  current: number;
  total?: number;
  continuous?: boolean;
}) {
  return (
    <div className="flex w-full flex-col gap-2">
      <div className="flex items-center text-[#4e3b3d]">
        <p
          className={`flex-1 ${continuous ? 'text-sm leading-[22px] font-medium' : 'text-xs leading-[18px]'}`}
        >
          {label}
        </p>
        <p className="text-sm leading-5 font-bold tracking-[-0.14px]">
          {current} / {total}
        </p>
      </div>
      {continuous ? (
        <div className="h-1.5 overflow-hidden rounded-[3px] bg-[#efe4dc]">
          <div
            className="h-1.5 rounded-[3px] bg-[#4e3b3d]"
            style={{ width: `${(current / total) * 100}%` }}
          />
        </div>
      ) : (
        <div className="flex h-1.5 gap-1.5">
          {Array.from({ length: total }, (_, index) => (
            <div
              key={index}
              className={`h-1.5 flex-1 rounded-[3px] ${index < current ? 'bg-[#4e3b3d]' : 'bg-[#efe4dc]'}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}

export function FieldLabel({ children }: { children: ReactNode }) {
  return <span className="text-sm leading-[22px] font-medium text-[#4e3b3d]">{children}</span>;
}

const fieldClass =
  'min-h-14 w-full rounded-xl border border-[#e6d8d2] bg-white px-3.5 text-base leading-6 text-[#4e3b3d] outline-none placeholder:text-[#8d7266]';

export function TextField({
  label,
  ...props
}: { label?: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex min-w-0 flex-1 flex-col gap-2">
      {label ? <FieldLabel>{label}</FieldLabel> : null}
      <input {...props} className={fieldClass} />
    </label>
  );
}

export function PrimaryButton({
  children,
  enabled = true,
  ...props
}: { enabled?: boolean } & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...props}
      disabled={!enabled || props.disabled}
      className={`flex h-[58px] w-full items-center justify-center rounded-xl text-[15px] leading-[22px] font-bold ${
        enabled ? 'bg-[#4e3b3d] text-white' : 'bg-[#efe4dc] text-[#8d7266]'
      }`}
    >
      {children}
    </button>
  );
}

export function CheckBox({
  checked,
  label,
  onChange,
  bold = false,
}: {
  checked: boolean;
  label: string;
  onChange: () => void;
  bold?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onChange}
      className="flex min-h-11 w-full min-w-0 flex-1 items-center gap-2.5 text-left"
    >
      <span
        className={`flex size-6 shrink-0 items-center justify-center rounded-lg border-[1.5px] ${
          checked ? 'border-[#4e3b3d] bg-[#4e3b3d]' : 'border-[#e6d8d2] bg-white'
        }`}
      >
        {checked ? <AuthIcon name="check" width={16} height={16} alt="" /> : null}
      </span>
      <span
        className={`flex-1 text-[#4e3b3d] ${
          bold ? 'text-lg leading-7 font-bold tracking-[-0.18px]' : 'text-sm leading-[22px]'
        }`}
      >
        {label}
      </span>
    </button>
  );
}
