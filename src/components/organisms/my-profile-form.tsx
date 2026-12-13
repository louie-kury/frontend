'use client';

import { useState } from 'react';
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

const profileErrors: Record<string, string> = {
  required: '필수 항목을 확인해 주세요.',
  nickname: '닉네임은 한글·영문·숫자 2~10자입니다. 서버에는 닉네임만 저장됩니다.',
  failed: '닉네임을 저장하지 못했습니다.',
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
  const [confirm, setConfirm] = useState(false);
  const [open, setOpen] = useState(myProfile.profilePublic);
  const [preview, setPreview] = useState('');
  const [photoError, setPhotoError] = useState('');
  const [emailLocal = '', emailDomain = ''] = account?.email.split('@') ?? [];
  const placeholder = account ? '미등록' : '조회 불가';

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
        <button type="button" className={myPrimaryClass} onClick={() => setConfirm(true)}>
          저장
        </button>
      }
    >
      <ScreenForm id="profile-form" action={saveProfile} className="gap-8">
        {message ? <Text tone="danger">{message}</Text> : null}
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
            value={account?.name ?? ''}
            readOnly
            placeholder={placeholder}
            className={signupInputClass}
          />
        </section>
        <section className="flex flex-col gap-3">
          <h2 className={titleClass}>닉네임</h2>
          <input
            name="nickname"
            defaultValue={nickname}
            placeholder="닉네임"
            className={signupInputClass}
          />
        </section>
        <section className="flex flex-col gap-3">
          <h2 className={titleClass}>연락처</h2>
          <input
            name="phone"
            aria-label="연락처"
            value={account?.phoneNumber ?? ''}
            readOnly
            placeholder={placeholder}
            className={signupInputClass}
          />
        </section>
        <section className="flex flex-col gap-3">
          <h2 className={titleClass}>주소</h2>
          <input
            name="address"
            aria-label="주소"
            value={account?.address ?? ''}
            readOnly
            placeholder={placeholder}
            className={signupInputClass}
          />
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
          성명, 연락처, 주소, 이메일은 조회만 가능합니다. 저장하면 닉네임만 변경됩니다.
        </Text>
        {error ? (
          <Text size="caption" tone="danger">
            {profileErrors[error] ?? profileErrors.failed}
          </Text>
        ) : null}
        <button type="submit" className="hidden" />
      </ScreenForm>
      <MyConfirm
        open={confirm}
        title="저장하시겠습니까?"
        confirmLabel="확인"
        onCancel={() => setConfirm(false)}
        onConfirm={() => {
          if (preview) setProfileImage(preview);
          document.querySelector<HTMLButtonElement>('#profile-form button[type="submit"]')?.click();
        }}
      />
    </MyScreen>
  );
}
