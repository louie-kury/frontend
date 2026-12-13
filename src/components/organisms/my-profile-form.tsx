'use client';

import { useRef, useState, useTransition } from 'react';
import { useRouter } from 'next/navigation';
import {
  changedProfile,
  profileChangesSchema,
  type ProfileDraft,
} from '@/domains/my/domain/profileChanges';
import { myProfile } from '@/domains/my/domain/catalog';
import type { AccountSnapshot } from '@/domains/my/application/port';
import { saveProfile } from '@/domains/my/interface/actions';
import { myPrimaryClass } from '@/components/atoms/my-field';
import { signupInputClass } from '@/components/atoms/signup-text-input';
import { MyAvatar } from '@/components/molecules/my-avatar';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { useAuth } from '@/components/providers/AuthProvider';
import { uploadMediaFile } from '@/domains/media/interface/actions';
import { MyScreen } from '@/components/templates/my-screen';
import { ScreenForm } from '@/components/ui/screen';
import { Text } from '@/components/ui/type';

const titleClass = 'text-[26px] leading-9 font-bold text-[#4e3b3d]';
const profileFields = ['name', 'nickname', 'phoneNumber', 'address'] as const;
type ProfileFieldErrors = Partial<Record<keyof ProfileDraft, string>>;

function validateProfileDraft(draft: ProfileDraft, baseline: ProfileDraft) {
  const changes = changedProfile(draft, baseline);
  const parsed = profileChangesSchema.safeParse(changes);
  const errors: ProfileFieldErrors = {};
  if (!parsed.success) {
    for (const field of profileFields) {
      const issue = parsed.error.issues.find((issue) => issue.path.at(-1) === field);
      if (issue) errors[field] = issue.message;
    }
  }
  return { parsed, errors };
}

const profileErrors: Record<string, string> = {
  required: '필수 항목을 확인해 주세요.',
  nickname: '닉네임은 한글·영문·숫자 2~10자입니다.',
  failed: '정보를 저장하지 못했습니다.',
};

export function MyProfileForm({
  error,
  nickname = '',
  account,
  message = '',
}: {
  error?: string;
  nickname?: string;
  account: AccountSnapshot | null;
  message?: string;
}) {
  const { setProfileImage } = useAuth();
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const submitting = useRef(false);
  const [pending, startTransition] = useTransition();
  const [saveMessage, setSaveMessage] = useState('');
  const [fieldErrors, setFieldErrors] = useState<ProfileFieldErrors>({});
  const [baseline, setBaseline] = useState({
    name: account?.name ?? '',
    phoneNumber: account?.phoneNumber ?? '',
    address: account?.address ?? '',
    nickname,
  });
  const [draft, setDraft] = useState(baseline);
  const changes = changedProfile(draft, baseline);
  const hasChanges = Object.keys(changes.account).length > 0 || changes.nickname !== undefined;
  const [confirm, setConfirm] = useState(false);
  const [open, setOpen] = useState(myProfile.profilePublic);
  const [preview, setPreview] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [emailLocal = '', emailDomain = ''] = account?.email.split('@') ?? [];
  const placeholder = account ? '미등록' : '조회 불가';

  function updateDraft(field: keyof ProfileDraft, value: string) {
    if (submitting.current) return;
    const next = { ...draft, [field]: value };
    setDraft(next);
    if (fieldErrors[field]) {
      const { errors } = validateProfileDraft(next, baseline);
      setFieldErrors((current) => ({ ...current, [field]: errors[field] }));
    }
  }

  function validateChanges() {
    if (submitting.current) return;
    const { parsed, errors } = validateProfileDraft(draft, baseline);
    setFieldErrors(errors);
    setSaveMessage('');
    if (!parsed.success) {
      const firstField = profileFields.find((field) => errors[field]);
      const input = formRef.current?.querySelector<HTMLInputElement>(`input[name="${firstField}"]`);
      input?.scrollIntoView({ block: 'center' });
      input?.focus({ preventScroll: true });
      return;
    }
    if (!hasChanges) {
      setSaveMessage('변경된 정보가 없습니다.');
      return;
    }
    setSaveMessage('');
    return parsed.data;
  }

  async function onSave(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    setConfirm(false);
    const changes = validateChanges();
    if (!changes) return;
    submitting.current = true;
    try {
      const result = await saveProfile(changes);
      const saved = {
        ...baseline,
        ...(result.account
          ? {
              name: result.account.name,
              phoneNumber: result.account.phoneNumber ?? '',
              address: result.account.address ?? '',
            }
          : {}),
        ...(result.profile ? { nickname: result.profile.nickname } : {}),
      };
      setBaseline(saved);
      setDraft({
        ...draft,
        ...(result.account
          ? {
              name: saved.name,
              phoneNumber: saved.phoneNumber,
              address: saved.address,
            }
          : {}),
        ...(result.profile ? { nickname: saved.nickname } : {}),
      });
      setSaveMessage(result.message);
      if (result.ok) router.push('/my/profile?notice=saved');
    } catch {
      setSaveMessage('저장 결과를 확인할 수 없습니다. 내 정보를 다시 조회한 후 재시도해 주세요.');
    } finally {
      submitting.current = false;
    }
  }

  async function onPhoto(file: File | undefined) {
    if (!file) return;
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      file.size > 10 * 1024 * 1024
    ) {
      setPhotoError('JPG·PNG·WEBP, 10MB 이하 사진을 선택해 주세요.');
      return;
    }
    const data = new FormData();
    data.set('file', file);
    data.set('usage', 'MEMBER_PROFILE');
    const uploaded = await uploadMediaFile(data);
    if (!uploaded.ok) {
      setPreview('');
      setPhotoError(uploaded.message);
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const image = new Image();
      image.onload = () => {
        const scale = 256 / Math.max(image.width, image.height);
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(image.width * Math.min(1, scale)));
        canvas.height = Math.max(1, Math.round(image.height * Math.min(1, scale)));
        canvas.getContext('2d')?.drawImage(image, 0, 0, canvas.width, canvas.height);
        const url = canvas.toDataURL('image/jpeg', 0.85);
        setPreview(url);
        setProfileImage(url);
        setPhotoError('');
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  }

  return (
    <MyScreen
      title="내 정보 수정"
      footer={
        <>
          <Text
            id="profile-save-message"
            role="status"
            aria-live="polite"
            size="caption"
            className={saveMessage ? 'mb-3' : ''}
          >
            {saveMessage}
          </Text>
          <button
            type="button"
            className={myPrimaryClass}
            disabled={pending || !hasChanges}
            onClick={() => {
              if (validateChanges()) setConfirm(true);
            }}
          >
            {pending ? '저장 중…' : '저장'}
          </button>
        </>
      }
    >
      <ScreenForm
        ref={formRef}
        id="profile-form"
        onSubmit={(event) => startTransition(() => onSave(event))}
        className="gap-8"
        aria-busy={pending}
      >
        {message ? <Text tone="danger">{message}</Text> : null}
        <fieldset disabled={pending} className="contents">
          <section className="flex flex-col gap-3">
            <h2 className={titleClass}>프로필 사진</h2>
            <label className="flex w-fit cursor-pointer flex-col items-center gap-2">
              {preview ? (
                // Preview is the file the user just picked.
                // eslint-disable-next-line @next/next/no-img-element
                <img src={preview} alt="" className="size-24 rounded-full object-cover" />
              ) : (
                <MyAvatar name={account?.name || nickname} size={96} />
              )}
              <span className="text-sm font-bold text-[#4e3b3d]">사진 변경</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                onChange={(event) => {
                  void onPhoto(event.target.files?.[0]);
                }}
              />
            </label>
            <Text size="caption" tone="muted">
              JPG·JPEG·PNG·WEBP / 10MB 이하
            </Text>
            {photoError ? (
              <Text size="caption" tone="danger">
                {photoError}
              </Text>
            ) : null}
          </section>
          <section className="flex flex-col gap-3">
            <h2 className={titleClass}>성명</h2>
            <input
              name="name"
              aria-label="성명"
              value={draft.name}
              onChange={(event) => updateDraft('name', event.target.value)}
              disabled={!account}
              aria-invalid={Boolean(fieldErrors.name)}
              aria-describedby={fieldErrors.name ? 'profile-name-error' : 'name-help'}
              placeholder={placeholder}
              className={`${signupInputClass} aria-invalid:border-[#c4513a]`}
            />
            {fieldErrors.name ? (
              <Text id="profile-name-error" size="caption" tone="danger">
                {fieldErrors.name}
              </Text>
            ) : (
              <Text id="name-help" size="caption" tone="muted">
                앞뒤 공백을 제외하고 공백 없이 2~50자로 입력해 주세요.
              </Text>
            )}
          </section>
          <section className="flex flex-col gap-3">
            <h2 className={titleClass}>닉네임</h2>
            <input
              name="nickname"
              value={draft.nickname}
              onChange={(event) => updateDraft('nickname', event.target.value)}
              disabled={!nickname}
              aria-label="닉네임"
              aria-invalid={Boolean(fieldErrors.nickname)}
              aria-describedby={fieldErrors.nickname ? 'profile-nickname-error' : undefined}
              placeholder="닉네임"
              className={`${signupInputClass} aria-invalid:border-[#c4513a]`}
            />
            {fieldErrors.nickname ? (
              <Text id="profile-nickname-error" size="caption" tone="danger">
                {fieldErrors.nickname}
              </Text>
            ) : null}
          </section>
          <section className="flex flex-col gap-3">
            <h2 className={titleClass}>연락처</h2>
            <input
              name="phoneNumber"
              aria-label="연락처"
              value={draft.phoneNumber}
              onChange={(event) => updateDraft('phoneNumber', event.target.value)}
              disabled={!account}
              inputMode="tel"
              aria-invalid={Boolean(fieldErrors.phoneNumber)}
              aria-describedby={
                fieldErrors.phoneNumber ? 'profile-phoneNumber-error' : 'phone-help'
              }
              placeholder={placeholder}
              className={`${signupInputClass} aria-invalid:border-[#c4513a]`}
            />
            {fieldErrors.phoneNumber ? (
              <Text id="profile-phoneNumber-error" size="caption" tone="danger">
                {fieldErrors.phoneNumber}
              </Text>
            ) : (
              <Text id="phone-help" size="caption" tone="muted">
                010으로 시작하는 숫자 11자리입니다. 등록된 연락처는 삭제할 수 없습니다.
              </Text>
            )}
          </section>
          <section className="flex flex-col gap-3">
            <h2 className={titleClass}>주소</h2>
            <input
              name="address"
              aria-label="주소"
              value={draft.address}
              onChange={(event) => updateDraft('address', event.target.value)}
              disabled={!account}
              aria-invalid={Boolean(fieldErrors.address)}
              aria-describedby={fieldErrors.address ? 'profile-address-error' : 'address-help'}
              placeholder={placeholder}
              className={`${signupInputClass} aria-invalid:border-[#c4513a]`}
            />
            {fieldErrors.address ? (
              <Text id="profile-address-error" size="caption" tone="danger">
                {fieldErrors.address}
              </Text>
            ) : (
              <Text id="address-help" size="caption" tone="muted">
                주소는 1~255자입니다. 등록된 주소는 삭제할 수 없습니다.
              </Text>
            )}
          </section>
          <section className="flex flex-col gap-3">
            <h2 className={titleClass}>이메일</h2>
            <div className="flex h-14 items-center overflow-hidden rounded-xl border border-[#e6d8d2] bg-white">
              <input
                name="emailLocal"
                value={emailLocal}
                readOnly
                placeholder={placeholder}
                aria-label="이메일 아이디"
                className="min-w-0 flex-1 bg-transparent px-3.5 text-base outline-none placeholder:text-[#8d7266]"
              />
              <span className="text-base text-[#8d7266]">@</span>
              <input
                name="emailDomain"
                value={emailDomain}
                readOnly
                placeholder={placeholder}
                aria-label="이메일 도메인"
                className="min-w-0 flex-1 bg-transparent px-3.5 text-base outline-none placeholder:text-[#8d7266]"
              />
            </div>
          </section>
          <section className="flex flex-col gap-3">
            <h2 className={titleClass}>프로필 공개</h2>
            <label className="flex min-h-11 items-center gap-2.5 text-sm text-[#4e3b3d]">
              <input
                type="checkbox"
                name="profilePublic"
                checked={open}
                onChange={(event) => setOpen(event.target.checked)}
                className="size-6 accent-[#4e3b3d]"
              />
              공개
            </label>
            <Text size="caption" tone="muted">
              내 프로필을 다른 사용자가 확인할 수 있습니다. 이름, 내가 쓴 글이 노출됩니다.
            </Text>
          </section>
          <Text size="caption" tone="muted">
            성명·연락처·주소·닉네임을 저장합니다. 이메일과 프로필 공개 설정은 이번 저장에 포함되지
            않습니다.
          </Text>
          {error ? (
            <Text size="caption" tone="danger">
              {profileErrors[error] ?? profileErrors.failed}
            </Text>
          ) : null}
        </fieldset>
        <button type="submit" className="hidden" />
      </ScreenForm>
      <MyConfirm
        open={confirm}
        title="저장하시겠습니까?"
        confirmLabel="확인"
        pending={pending}
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          if (preview) setProfileImage(preview);
          formRef.current?.requestSubmit();
        }}
      />
    </MyScreen>
  );
}
