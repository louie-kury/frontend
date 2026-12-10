'use client';

import { useState } from 'react';
import { myProfile } from '@/domains/my/domain/catalog';
import { saveProfile } from '@/domains/my/interface/actions';
import { myPrimaryClass } from '@/components/atoms/my-field';
import { signupInputClass } from '@/components/atoms/signup-text-input';
import { MyAvatar } from '@/components/molecules/my-avatar';
import { MyConfirm } from '@/components/molecules/my-confirm';
import { PostcodeModal } from '@/components/molecules/postcode-modal';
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

export function MyProfileForm({ error, nickname = '' }: { error?: string; nickname?: string }) {
  const profile = { ...myProfile, nickname };
  const { setProfileImage } = useAuth();
  const [zip, setZip] = useState(profile.zip);
  const [address, setAddress] = useState(profile.address);
  const [finder, setFinder] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const [open, setOpen] = useState(profile.profilePublic);
  const [preview, setPreview] = useState('');
  const [photoError, setPhotoError] = useState('');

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
        <section className="flex flex-col gap-3">
          <h2 className={titleClass}>프로필 사진</h2>
          <label className="flex w-fit cursor-pointer flex-col items-center gap-2">
            {preview ? (
              // Preview is the file the user just picked.
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="" className="size-24 rounded-full object-cover" />
            ) : (
              <MyAvatar name={profile.name} size={96} />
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
            defaultValue={profile.name}
            placeholder="성명"
            className={signupInputClass}
          />
        </section>
        <section className="flex flex-col gap-3">
          <h2 className={titleClass}>닉네임</h2>
          <input
            name="nickname"
            defaultValue={profile.nickname}
            placeholder="닉네임"
            className={signupInputClass}
          />
        </section>
        <section className="flex flex-col gap-3">
          <h2 className={titleClass}>연락처</h2>
          <input
            name="phone"
            defaultValue={profile.phone}
            placeholder="01012345678"
            className={signupInputClass}
          />
        </section>
        <section className="flex flex-col gap-3">
          <h2 className={titleClass}>주소</h2>
          <div className="flex gap-2.5">
            <input
              name="zip"
              value={zip}
              readOnly
              placeholder="우편번호"
              onClick={() => setFinder(true)}
              className="min-h-14 min-w-0 flex-1 rounded-xl border border-[#e6d8d2] bg-white px-3.5 text-base outline-none"
            />
            <button
              type="button"
              onClick={() => setFinder(true)}
              className="h-14 w-[110px] rounded-xl border border-[#e6d8d2] bg-white text-[15px] font-bold"
            >
              주소찾기
            </button>
          </div>
          <input
            name="address"
            value={address}
            readOnly
            placeholder="주소"
            onClick={() => setFinder(true)}
            className={signupInputClass}
          />
          <input
            name="detail"
            defaultValue={profile.detail}
            placeholder="상세주소"
            className={signupInputClass}
          />
        </section>
        <section className="flex flex-col gap-3">
          <h2 className={titleClass}>이메일</h2>
          <div className="flex h-14 items-center overflow-hidden rounded-xl border border-[#e6d8d2] bg-white">
            <input
              name="emailLocal"
              defaultValue={profile.emailLocal}
              placeholder="이메일"
              aria-label="이메일 아이디"
              className="min-w-0 flex-1 bg-transparent px-3.5 text-base outline-none placeholder:text-[#8d7266]"
            />
            <span className="text-base text-[#8d7266]">@</span>
            <input
              name="emailDomain"
              defaultValue={profile.emailDomain}
              placeholder="naver.com"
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
          서버에는 닉네임만 저장됩니다. 성명, 연락처, 주소, 이메일은 아직 프로필 API에 없습니다.
        </Text>
        {error ? (
          <Text size="caption" tone="danger">
            {profileErrors[error] ?? profileErrors.failed}
          </Text>
        ) : null}
        <button type="submit" className="hidden" />
      </ScreenForm>
      {finder ? (
        <PostcodeModal
          onClose={() => setFinder(false)}
          onSelect={(selected) => {
            setZip(selected.zip);
            setAddress(selected.address);
            setFinder(false);
          }}
        />
      ) : null}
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
