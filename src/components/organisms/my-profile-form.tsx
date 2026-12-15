'use client';

import { useEffect, useRef, useState, useTransition, type ReactNode } from 'react';
import { useRouter } from 'next/navigation';
import {
  changedProfile,
  profileChangesSchema,
  type ProfileDraft,
} from '@/domains/my/domain/profileChanges';
import { myProfile } from '@/domains/my/domain/catalog';
import type { AccountSnapshot } from '@/domains/my/application/port';
import type { ProfileSaveResult } from '@/domains/my/application/saveProfileChanges';
import { loadMyProfilePage, saveProfile } from '@/domains/my/interface/actions';
import { myInputClass, myLabelClass, myPrimaryClass } from '@/components/atoms/my-field';
import { MyAvatar } from '@/components/molecules/my-avatar';
import { useAuth } from '@/components/providers/AuthProvider';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { uploadMediaFile } from '@/domains/media/interface/actions';
import { MyScreen } from '@/components/templates/my-screen';
import { ScreenForm } from '@/components/ui/screen';
import { Text } from '@/components/ui/type';

const profileFields = ['name', 'nickname', 'phoneNumber', 'address'] as const;
const fieldClass = `${myInputClass} aria-invalid:border-[#c4513a] disabled:bg-[#f7f1ee] disabled:text-[#8d7266]`;
const cardClass = 'overflow-hidden rounded-[24px] border border-[#eadfd9] bg-white';
type ProfileFieldErrors = Partial<Record<keyof ProfileDraft, string>>;

function validateProfileDraft(
  draft: ProfileDraft,
  baseline: ProfileDraft,
  profileMediaId?: string,
) {
  const changes = changedProfile(draft, baseline);
  const parsed = profileChangesSchema.safeParse({
    ...changes,
    ...(profileMediaId ? { profileMediaId } : {}),
  });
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
  profileImageUrl = '',
  profileMediaId,
  account,
  message = '',
}: {
  error?: string;
  nickname?: string;
  profileImageUrl?: string;
  profileMediaId?: string;
  account: AccountSnapshot | null;
  message?: string;
}) {
  const router = useRouter();
  const { setProfileImage } = useAuth();
  const formRef = useRef<HTMLFormElement>(null);
  const submitting = useRef(false);
  const uploadingPhoto = useRef(false);
  const [pending, startTransition] = useTransition();
  const [uploading, setUploading] = useState(false);
  const [photo, setPhoto] = useState<{ mediaId: string; preview: string } | null>(null);
  const preview = photo?.preview;
  const [savedPhoto, setSavedPhoto] = useState({ mediaId: profileMediaId, url: profileImageUrl });
  const [photoOutcomeUnknown, setPhotoOutcomeUnknown] = useState(false);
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
  const hasChanges =
    Object.keys(changes.account).length > 0 || changes.nickname !== undefined || photo !== null;
  const [confirm, setConfirm] = useState(false);
  const [open, setOpen] = useState(myProfile.profilePublic);
  const [photoError, setPhotoError] = useState('');
  const [emailLocal = '', emailDomain = ''] = account?.email.split('@') ?? [];
  const placeholder = account ? '미등록' : '조회 불가';

  useEffect(() => {
    return () => {
      uploadingPhoto.current = false;
    };
  }, []);

  useEffect(() => {
    if (preview) return () => URL.revokeObjectURL(preview);
  }, [preview]);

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
    if (submitting.current || uploadingPhoto.current || photoOutcomeUnknown) return;
    const { parsed, errors } = validateProfileDraft(draft, baseline, photo?.mediaId);
    setFieldErrors(errors);
    setSaveMessage('');
    if (!parsed.success) {
      const firstField = profileFields.find((field) => errors[field]);
      if (!firstField) {
        setSaveMessage(parsed.error.issues[0].message);
        return;
      }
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
      const result = await saveProfile(changes).catch(async (): Promise<ProfileSaveResult> => {
        const message = '저장 결과를 확인할 수 없습니다. 내 정보를 다시 조회한 후 재시도해 주세요.';
        if (!changes.profileMediaId) return { ok: false, message };
        const current = await loadMyProfilePage().catch(() => null);
        const profile = current?.ok ? (current.profile ?? undefined) : undefined;
        const photoSaved = profile?.profileMediaId === changes.profileMediaId;
        const accountChanged = Object.keys(changes.account).length > 0;
        return {
          ok: photoSaved && !accountChanged,
          profile,
          profileOutcomeUnknown: !photoSaved,
          message: photoSaved
            ? accountChanged
              ? '사진을 저장했습니다. 나머지 정보는 다시 조회해 주세요.'
              : '변경한 정보를 저장했습니다.'
            : message,
        };
      });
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
        ...(result.profile && (!result.profileOutcomeUnknown || changes.nickname === undefined)
          ? { nickname: saved.nickname }
          : {}),
      });
      if (result.profile) {
        setSavedPhoto({
          mediaId: result.profile.profileMediaId,
          url: result.profile.profileImageUrl,
        });
        if (result.profile.profileImageUrl) setProfileImage(result.profile.profileImageUrl);
      }
      if (result.ok || (result.profile && result.profile.profileMediaId !== savedPhoto.mediaId)) {
        setPhoto(null);
      } else if (result.profileOutcomeUnknown) {
        setPhotoOutcomeUnknown(true);
      }
      setSaveMessage(result.message);
      if (result.ok) {
        router.refresh();
        router.push('/my/profile?notice=saved');
      }
    } finally {
      submitting.current = false;
    }
  }

  async function onPhoto(file: File | undefined) {
    if (!file || uploadingPhoto.current || submitting.current) return;
    setPhoto(null);
    setPhotoOutcomeUnknown(false);
    setSaveMessage('');
    if (
      !['image/jpeg', 'image/png', 'image/webp'].includes(file.type) ||
      file.size > 10 * 1024 * 1024
    ) {
      setPhotoError('JPG·PNG·WEBP, 10MB 이하 사진을 선택해 주세요.');
      return;
    }
    uploadingPhoto.current = true;
    setUploading(true);
    setPhotoError('');
    const data = new FormData();
    data.set('file', file);
    data.set('usage', 'MEMBER_PROFILE');
    try {
      const uploaded = await uploadMediaFile(data);
      if (!uploadingPhoto.current) return;
      if (!uploaded.ok) {
        setPhotoError(uploaded.message);
        return;
      }
      setPhoto({ mediaId: uploaded.mediaId, preview: URL.createObjectURL(file) });
    } catch {
      setPhotoError('사진을 올리지 못했습니다. 다시 시도해 주세요.');
    } finally {
      uploadingPhoto.current = false;
      setUploading(false);
    }
  }

  return (
    <MyScreen
      title="내 정보 수정"
      lead="닉네임과 소개는 다른 사람에게 보이는 정보입니다."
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
            disabled={pending || uploading || photoOutcomeUnknown || !hasChanges}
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
        className="gap-4"
        aria-busy={pending}
      >
        {message ? <Text tone="danger">{message}</Text> : null}
        <fieldset disabled={pending} className="contents">
          <section className={`${cardClass} flex flex-col items-center px-5 py-6`}>
            <label className="flex cursor-pointer flex-col items-center gap-3">
              <span className="relative">
                {preview && !photoOutcomeUnknown ? (
                  // Preview is the file the user just picked.
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={preview}
                    alt="새 프로필 사진 미리보기"
                    className="size-24 rounded-full object-cover ring-4 ring-[#f7f1ee]"
                  />
                ) : (
                  <span className="block rounded-full ring-4 ring-[#f7f1ee]">
                    <MyAvatar
                      name={account?.name || nickname}
                      size={96}
                      imageUrl={savedPhoto.url}
                    />
                  </span>
                )}
                <span className="absolute right-0 bottom-0 flex size-8 items-center justify-center rounded-full bg-[#4e3b3d] text-white ring-[3px] ring-white">
                  <CameraMark />
                </span>
              </span>
              <span className="text-center">
                <span className="block text-lg leading-7 font-bold text-[#352c32]">
                  {draft.name.trim() || nickname || '회원'}
                </span>
                <span className="mt-0.5 block text-xs leading-[18px] text-[#8d7266]">
                  {draft.nickname || '닉네임을 입력해 주세요'}
                </span>
              </span>
              <span className="rounded-full bg-[#f7f1ee] px-3 py-1.5 text-xs leading-[18px] font-bold text-[#77565e]">
                {uploading ? '사진 올리는 중…' : photo ? '새 사진이 선택됨' : '사진 변경'}
              </span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                disabled={uploading}
                onChange={(event) => {
                  void onPhoto(event.target.files?.[0]);
                  event.target.value = '';
                }}
              />
            </label>
            <Text size="caption" tone="muted" className="mt-3">
              JPG·PNG·WEBP, 10MB 이하
            </Text>
            {photoError ? (
              <Text size="caption" tone="danger" className="mt-1">
                {photoError}
              </Text>
            ) : null}
          </section>
          <section className={cardClass}>
            <div className="px-4 pt-4 pb-1">
              <Text weight="bold">기본 정보</Text>
              <Text size="caption" tone="muted" className="mt-0.5">
                사진, 성명, 닉네임, 연락처, 주소를 저장합니다.
              </Text>
            </div>
            <div className="divide-y divide-[#f3ebe7]">
              {profileField({
                label: '성명',
                error: fieldErrors.name,
                errorId: 'profile-name-error',
                hint: '공백 없이 2~50자로 입력해 주세요.',
                hintId: 'name-help',
                children: (
                  <input
                    name="name"
                    aria-label="성명"
                    value={draft.name}
                    onChange={(event) => updateDraft('name', event.target.value)}
                    disabled={!account}
                    aria-invalid={Boolean(fieldErrors.name)}
                    aria-describedby={fieldErrors.name ? 'profile-name-error' : 'name-help'}
                    placeholder={placeholder}
                    className={fieldClass}
                  />
                ),
              })}
              {profileField({
                label: '닉네임',
                error: fieldErrors.nickname,
                errorId: 'profile-nickname-error',
                children: (
                  <input
                    name="nickname"
                    value={draft.nickname}
                    onChange={(event) => updateDraft('nickname', event.target.value)}
                    disabled={!nickname}
                    aria-label="닉네임"
                    aria-invalid={Boolean(fieldErrors.nickname)}
                    aria-describedby={fieldErrors.nickname ? 'profile-nickname-error' : undefined}
                    placeholder="닉네임"
                    className={fieldClass}
                  />
                ),
              })}
              {profileField({
                label: '연락처',
                error: fieldErrors.phoneNumber,
                errorId: 'profile-phoneNumber-error',
                hint: '010으로 시작하는 숫자 11자리입니다. 등록된 연락처는 삭제할 수 없습니다.',
                hintId: 'phone-help',
                children: (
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
                    className={fieldClass}
                  />
                ),
              })}
              {profileField({
                label: '주소',
                error: fieldErrors.address,
                errorId: 'profile-address-error',
                hint: '1~255자로 입력해 주세요. 등록된 주소는 삭제할 수 없습니다.',
                hintId: 'address-help',
                children: (
                  <input
                    name="address"
                    aria-label="주소"
                    value={draft.address}
                    onChange={(event) => updateDraft('address', event.target.value)}
                    disabled={!account}
                    aria-invalid={Boolean(fieldErrors.address)}
                    aria-describedby={
                      fieldErrors.address ? 'profile-address-error' : 'address-help'
                    }
                    placeholder={placeholder}
                    className={fieldClass}
                  />
                ),
              })}
            </div>
          </section>
          <section className={cardClass}>
            <div className="px-4 pt-4 pb-3">
              <Text weight="bold">계정</Text>
              <Text size="caption" tone="muted" className="mt-0.5">
                이메일과 공개 설정은 이번 저장에 포함되지 않습니다.
              </Text>
            </div>
            <div className="border-t border-[#f3ebe7] px-4 py-3.5">
              <span className={myLabelClass}>이메일</span>
              <div className="mt-1.5 flex h-14 items-center rounded-2xl border border-[#eadfd9] bg-[#f7f1ee] px-3.5">
                <input
                  name="emailLocal"
                  value={emailLocal}
                  readOnly
                  placeholder={placeholder}
                  aria-label="이메일 아이디"
                  className="min-w-0 flex-1 bg-transparent text-base text-[#8d7266] outline-none placeholder:text-[#8d7266]"
                />
                <span className="text-base text-[#8d7266]">@</span>
                <input
                  name="emailDomain"
                  value={emailDomain}
                  readOnly
                  placeholder={placeholder}
                  aria-label="이메일 도메인"
                  className="min-w-0 flex-1 bg-transparent px-2 text-base text-[#8d7266] outline-none placeholder:text-[#8d7266]"
                />
              </div>
            </div>
            <label className="flex items-center justify-between gap-4 border-t border-[#f3ebe7] px-4 py-3.5">
              <span>
                <span className={myLabelClass}>프로필 공개</span>
                <Text size="caption" tone="muted" className="mt-0.5 block">
                  다른 사용자가 이름과 내가 쓴 글을 볼 수 있어요.
                </Text>
              </span>
              <span className="relative inline-flex shrink-0">
                <input
                  type="checkbox"
                  name="profilePublic"
                  checked={open}
                  onChange={(event) => setOpen(event.target.checked)}
                  aria-label="프로필 공개"
                  className="peer sr-only"
                />
                <span
                  aria-hidden
                  className="block h-7 w-12 rounded-full bg-[#efe4dc] transition-colors peer-checked:bg-[#4e3b3d]"
                />
                <span
                  aria-hidden
                  className="pointer-events-none absolute top-0.5 left-0.5 size-6 rounded-full bg-white shadow-sm transition-transform peer-checked:translate-x-5"
                />
              </span>
            </label>
          </section>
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
        onConfirm={() => formRef.current?.requestSubmit()}
      />
    </MyScreen>
  );
}

function profileField({
  label,
  error,
  errorId,
  hint,
  hintId,
  children,
}: {
  label: string;
  error?: string;
  errorId?: string;
  hint?: string;
  hintId?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5 px-4 py-3.5">
      <span className={myLabelClass}>{label}</span>
      {children}
      {error ? (
        <Text id={errorId} size="caption" tone="danger">
          {error}
        </Text>
      ) : hint ? (
        <Text id={hintId} size="caption" tone="muted">
          {hint}
        </Text>
      ) : null}
    </div>
  );
}

function CameraMark() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true">
      <path
        d="M2.4 5.4h2.1l.9-1.4h4.2l.9 1.4h2.1a1 1 0 0 1 1 1v6.1a1 1 0 0 1-1 1H2.4a1 1 0 0 1-1-1V6.4a1 1 0 0 1 1-1Z"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinejoin="round"
      />
      <circle cx="8" cy="9" r="1.8" fill="none" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}
