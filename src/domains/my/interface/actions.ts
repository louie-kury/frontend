'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import {
  loadPet,
  loadPets,
  loadProfile,
  removePets,
  saveNickname,
  savePetChanges,
} from '@/domains/my/application/profilePets';
import { memberGateway, petGateway } from '@/domains/my/composition';
import { readApiSession } from '@/lib/apiSession';

const nicknamePattern = /^[가-힣A-Za-z0-9]{2,10}$/;

function text(formData: FormData, key: string) {
  return String(formData.get(key) ?? '').trim();
}

export async function loadMyProfilePage() {
  const session = await readApiSession();
  if (!session) {
    return {
      ok: false as const,
      profile: null,
      message: '아이디로 로그인하면 프로필을 불러옵니다.',
    };
  }
  const result = await loadProfile(memberGateway, session);
  if (!result.ok) return { ok: false as const, profile: null, message: result.message };
  return {
    ok: true as const,
    profile: result.profile,
    message: result.profile ? '' : '등록된 프로필이 없습니다.',
  };
}

export async function loadMyPetsPage() {
  const session = await readApiSession();
  if (!session) {
    return { ok: false as const, pets: [], message: '아이디로 로그인하면 반려동물을 불러옵니다.' };
  }
  const result = await loadPets(petGateway, session);
  if (!result.ok) return { ok: false as const, pets: [], message: result.message };
  return { ok: true as const, pets: result.pets, message: '' };
}

export async function loadMyPetPage(petId: string) {
  const session = await readApiSession();
  if (!session)
    return { ok: false as const, pet: null, message: '아이디로 로그인하면 반려동물을 불러옵니다.' };
  const result = await loadPet(petGateway, session, petId);
  if (!result.ok) return { ok: false as const, pet: null, message: result.message };
  return { ok: true as const, pet: result.pet, message: '' };
}

export async function deleteMyPets(petIds: string[]) {
  const session = await readApiSession();
  if (!session) return { ok: false as const, message: '아이디로 로그인하면 삭제할 수 있습니다.' };
  const result = await removePets(petGateway, session, petIds);
  if (!result.ok) return result;
  revalidatePath('/my/pets');
  revalidatePath('/my');
  return { ok: true as const, message: '' };
}

export async function savePet(formData: FormData) {
  const id = text(formData, 'id');
  const name = text(formData, 'name');
  const back = text(formData, 'back') || (id ? `/my/pets/${id}` : '/my/pets/new');
  if (name.length < 2 || name.length > 8 || !/^[\p{Script=Hangul}a-zA-Z0-9]+$/u.test(name)) {
    redirect(`${back}?error=name`);
  }
  if (!text(formData, 'species') || !text(formData, 'gender') || !text(formData, 'breed')) {
    redirect(`${back}?error=required`);
  }
  if (!id) {
    redirect('/my/pets/new?error=species');
  }
  const session = await readApiSession();
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(back)}`);
  }
  const gender = text(formData, 'gender');
  const neutered = text(formData, 'neutered');
  const weight = Number(text(formData, 'weight'));
  const birth = text(formData, 'birth');
  const saved = await savePetChanges(petGateway, session, id, {
    name,
    sex: gender === '남' ? 'MALE' : 'FEMALE',
    neutered: neutered === '완료' || neutered === '진행',
    weight: Number.isFinite(weight) && weight > 0 ? weight : null,
    birth: /^\d{4}-\d{2}-\d{2}$/.test(birth) ? birth : null,
  });
  if (!saved.ok) {
    redirect(`${back}?error=failed`);
  }
  revalidatePath('/my/pets');
  revalidatePath(`/my/pets/${id}`);
  revalidatePath('/my');
  redirect('/my/pets?notice=saved');
}

export async function saveProfile(formData: FormData) {
  const nickname = text(formData, 'nickname');
  if (!text(formData, 'name') || !nickname || !text(formData, 'phone')) {
    redirect('/my/profile/edit?error=required');
  }
  if (!nicknamePattern.test(nickname)) {
    redirect('/my/profile/edit?error=nickname');
  }
  const session = await readApiSession();
  if (!session) {
    redirect('/login?callbackUrl=/my/profile/edit');
  }
  const saved = await saveNickname(memberGateway, session, nickname);
  if (!saved.ok) {
    redirect('/my/profile/edit?error=failed');
  }
  revalidatePath('/my/profile');
  revalidatePath('/my');
  redirect('/my/profile?notice=saved');
}

export async function chargePoints(formData: FormData) {
  if (!text(formData, 'pack')) {
    redirect('/my/points/charge?error=pack');
  }
  redirect('/my/points?notice=charged');
}

export async function requestRefund(formData: FormData) {
  const amount = Number(text(formData, 'amount').replace(/,/g, ''));
  if (!Number.isFinite(amount) || amount < 100) {
    redirect('/my/points/refund?error=amount');
  }
  if (!text(formData, 'reason')) {
    redirect('/my/points/refund?error=reason');
  }
  redirect('/my/points?notice=refund');
}

export async function saveReview(formData: FormData) {
  const body = text(formData, 'body');
  if (body.length < 1) {
    redirect('/my/reviews?error=review');
  }
  redirect('/my/reviews?notice=review&tab=done');
}

export async function saveInquiry(formData: FormData) {
  const id = text(formData, 'id');
  const back = id ? `/my/inquiries/${id}/edit` : '/my/inquiries/new';
  if (!text(formData, 'title') || !text(formData, 'category') || !text(formData, 'body')) {
    redirect(`${back}?error=required`);
  }
  redirect(id ? `/my/inquiries/${id}?notice=saved` : '/my/inquiries?notice=saved');
}

export async function changePassword(formData: FormData) {
  const next = text(formData, 'next');
  const confirm = text(formData, 'confirm');
  if (!text(formData, 'current') || next.length < 8) {
    redirect('/my/settings/password?error=rule');
  }
  if (next !== confirm) {
    redirect('/my/settings/password?error=mismatch');
  }
  redirect('/my/settings?notice=password');
}

export async function withdrawAccount(formData: FormData) {
  if (formData.get('agree') !== 'yes') {
    redirect('/my/settings/withdraw?error=agree');
  }
  redirect('/?notice=withdrawn');
}
