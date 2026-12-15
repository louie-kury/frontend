'use server';

import { revalidatePath } from 'next/cache';
import { rememberProfileImage } from '@/lib/serverSession';
import { redirect } from 'next/navigation';
import {
  loadAccount,
  loadPet,
  loadPetCatalog,
  loadPets,
  loadProfile,
  registerPet,
  removePets,
  savePetChanges,
} from '@/domains/my/application/profilePets';
import type { PetDraft, PetVaccination, PetVaccinationDraft } from '@/domains/my/application/port';
import { accountGateway, memberGateway, petGateway } from '@/domains/my/composition';
import { petFormBack, petRegisteredPath } from '@/domains/my/domain/petReturn';
import { readApiSession } from '@/lib/apiSession';
import {
  saveProfileChanges,
  type ProfileSaveResult,
} from '@/domains/my/application/saveProfileChanges';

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

export async function loadMyAccountPage() {
  const session = await readApiSession();
  if (!session) {
    return { account: null, message: '로그인한 후 계정 정보를 확인해 주세요.' };
  }
  const result = await loadAccount(accountGateway, session);
  if (!result.ok) return { account: null, message: result.message };
  return { account: result.account, message: '' };
}

export async function loadPetOptions() {
  const result = await loadPetCatalog(petGateway);
  if (!result.ok) {
    return { ok: false as const, species: [], breeds: [], message: result.message };
  }
  return { ok: true as const, ...result.catalog, message: '' };
}

export async function loadMyPetsPage() {
  const session = await readApiSession();
  if (!session) {
    return {
      ok: false as const,
      pets: [],
      signedOut: true,
      replaced: false,
      message: '아이디로 로그인하면 반려동물을 불러옵니다.',
    };
  }
  const result = await loadPets(petGateway, session);
  if (!result.ok) {
    return {
      ok: false as const,
      pets: [],
      signedOut: false,
      replaced: result.access === 'replaced',
      message: result.message,
    };
  }
  return { ok: true as const, pets: result.pets, signedOut: false, replaced: false, message: '' };
}

export async function loadMyPetPage(petId: string) {
  const session = await readApiSession();
  if (!session)
    return { ok: false as const, pet: null, message: '아이디로 로그인하면 반려동물을 불러옵니다.' };
  const result = await loadPet(petGateway, session, petId);
  if (!result.ok) return { ok: false as const, pet: null, message: result.message };
  return { ok: true as const, pet: result.pet, message: '' };
}

export async function loadPetVaccinations(petId: string) {
  const session = await readApiSession();
  if (!session) {
    return {
      ok: false as const,
      vaccines: [],
      records: [] as PetVaccination[],
      message: '아이디로 로그인하면 예방접종을 불러옵니다.',
    };
  }
  const [vaccines, records] = await Promise.all([
    petGateway.listVaccineNames(session),
    petGateway.listVaccinations(session, petId),
  ]);
  if (!vaccines.ok) {
    return {
      ok: false as const,
      vaccines: [],
      records: [] as PetVaccination[],
      message: vaccines.message,
    };
  }
  if (!records.ok) {
    return {
      ok: false as const,
      vaccines: vaccines.vaccines,
      records: [] as PetVaccination[],
      message: records.message,
    };
  }
  return { ok: true as const, vaccines: vaccines.vaccines, records: records.records, message: '' };
}

export async function savePetVaccination(formData: FormData) {
  const petId = text(formData, 'petId');
  const vaccineNameId = text(formData, 'vaccineNameId');
  const vaccinatedOn = text(formData, 'vaccinatedOn');
  const nextVaccinationOn = text(formData, 'nextVaccinationOn');
  const hospitalName = text(formData, 'hospitalName');
  const memo = text(formData, 'memo');
  if (!petId || !vaccineNameId || !/^\d{4}-\d{2}-\d{2}$/.test(vaccinatedOn)) {
    return {
      ok: false as const,
      records: [] as PetVaccination[],
      message: '접종 이름과 접종일을 입력해 주세요.',
    };
  }
  if (nextVaccinationOn && !/^\d{4}-\d{2}-\d{2}$/.test(nextVaccinationOn)) {
    return {
      ok: false as const,
      records: [] as PetVaccination[],
      message: '다음 접종일은 YYYY-MM-DD 형식이어야 합니다.',
    };
  }
  if (hospitalName.length > 100 || memo.length > 300) {
    return {
      ok: false as const,
      records: [] as PetVaccination[],
      message: '병원명은 100자, 메모는 300자까지 입력할 수 있습니다.',
    };
  }
  const session = await readApiSession();
  if (!session) {
    return {
      ok: false as const,
      records: [] as PetVaccination[],
      message: '아이디로 로그인하면 예방접종을 등록할 수 있습니다.',
    };
  }
  const draft: PetVaccinationDraft = {
    vaccineNameId,
    vaccinatedOn,
    nextVaccinationOn: nextVaccinationOn || null,
    hospitalName: hospitalName || null,
    memo: memo || null,
    requestKey: text(formData, 'requestKey') || undefined,
  };
  const saved = await petGateway.createVaccination(session, petId, draft);
  if (!saved.ok) {
    return { ok: false as const, records: [] as PetVaccination[], message: saved.message };
  }
  const listed = await petGateway.listVaccinations(session, petId);
  revalidatePath(`/my/pets/${petId}`);
  if (!listed.ok) {
    return {
      ok: true as const,
      records: [] as PetVaccination[],
      message: '예방접종을 등록했습니다. 목록을 다시 불러와 주세요.',
    };
  }
  return { ok: true as const, records: listed.records, message: '예방접종을 등록했습니다.' };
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

function petDraft(formData: FormData, name: string): PetDraft | null {
  const speciesId = text(formData, 'speciesId');
  const breedId = text(formData, 'breedId');
  const gender = text(formData, 'gender');
  const neutered = text(formData, 'neutered');
  if (!speciesId || !breedId || !neutered || (gender !== '남' && gender !== '여')) return null;
  const weight = Number(text(formData, 'weight'));
  const birth = text(formData, 'birth');
  return {
    name,
    speciesId,
    breedId,
    sex: gender === '남' ? 'MALE' : 'FEMALE',
    neutered: neutered === '완료' || neutered === '진행',
    weight: Number.isFinite(weight) && weight > 0 ? Math.round(weight * 1000) / 1000 : null,
    birth: /^\d{4}-\d{2}-\d{2}$/.test(birth) ? birth : null,
    profileMediaId: formData.has('profileMediaId')
      ? text(formData, 'profileMediaId') || null
      : undefined,
    requestKey: text(formData, 'requestKey') || undefined,
  };
}

export async function savePet(formData: FormData) {
  const id = text(formData, 'id');
  const name = text(formData, 'name');
  const returnTo = id ? null : text(formData, 'returnTo');
  const formPath = text(formData, 'back') || (id ? `/my/pets/${id}` : '/my/pets/new');
  if (name.length < 2 || name.length > 8 || !/^[\p{Script=Hangul}a-zA-Z0-9]+$/u.test(name)) {
    redirect(petFormBack(formPath, returnTo, 'name'));
  }
  const draft = petDraft(formData, name);
  if (!draft || draft.weight == null) {
    redirect(petFormBack(formPath, returnTo, 'required'));
  }
  const session = await readApiSession();
  if (!session) {
    redirect(`/login?callbackUrl=${encodeURIComponent(petFormBack(formPath, returnTo))}`);
  }
  const saved = id
    ? await savePetChanges(petGateway, session, id, draft)
    : await registerPet(petGateway, session, draft);
  if (!saved.ok) {
    return '반려동물을 저장하지 못했습니다. 입력을 확인하고 다시 시도해 주세요.';
  }
  revalidatePath('/my/pets');
  if (id) revalidatePath(`/my/pets/${id}`);
  revalidatePath('/my');
  revalidatePath('/');
  revalidatePath('/consult');
  redirect(id ? '/my/pets?notice=saved' : petRegisteredPath(returnTo));
}

export async function saveProfile(input: unknown): Promise<ProfileSaveResult> {
  const session = await readApiSession();
  if (!session) {
    return { ok: false, message: '다시 로그인한 후 정보를 수정해 주세요.' };
  }
  const result = await saveProfileChanges(accountGateway, memberGateway, session, input);
  if (result.profile?.profileImageUrl) {
    rememberProfileImage(session.accountId, result.profile.profileImageUrl);
  }
  if (result.account || result.profile) {
    revalidatePath('/my/profile');
    revalidatePath('/my/profile/edit');
    revalidatePath('/my');
  }
  return result;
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
