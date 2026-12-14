import { matchApiUrl } from '@/config/apiuri';
import type { PetDraft, PetPort } from '@/domains/my/application/port';
import { speciesLabel, type MyPet } from '@/domains/my/domain/catalog';
import { listPetCatalog } from '@/domains/my/infrastructure/mysql/petCatalog';
import type { ApiSession } from '@/lib/apiSession';
import { springFetch } from '@/lib/fetchClients';
import { PETS_UNAVAILABLE_MESSAGE, SESSION_REPLACED_MESSAGE } from '@/lib/gatewayAccess';

type Named = { speciesId?: string; breedId?: string; name?: string };
type Age = { years?: number; months?: number };
type PetMedia = { mediaId?: string | null };
type PetDto = {
  petId?: string;
  name?: string;
  species?: Named | null;
  breed?: Named | null;
  age?: Age | null;
  sex?: string;
  isNeutered?: boolean | null;
  weight?: number | null;
  birth?: string | null;
  profileMedia?: PetMedia | null;
};

function bearer(token: string) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

function sexLabel(sex: string | undefined) {
  if (sex === 'MALE') return '남';
  if (sex === 'FEMALE') return '여';
  return sex ?? '';
}

function ageLabel(age: Age | null | undefined) {
  if (!age) return '';
  if (age.years) return `${age.years}세`;
  if (age.months) return `${age.months}개월`;
  return '';
}

function mediaIdOf(media: PetMedia | null | undefined) {
  const id = media?.mediaId?.trim() ?? '';
  return /^[0-9a-f-]{36}$/i.test(id) ? id : '';
}

function mapPet(dto: PetDto): MyPet | null {
  if (!dto.petId || !dto.name) return null;
  const mediaId = mediaIdOf(dto.profileMedia);
  return {
    id: dto.petId,
    name: dto.name,
    species: speciesLabel(dto.species?.name ?? ''),
    speciesId: dto.species?.speciesId,
    breed: dto.breed?.name ?? '',
    breedId: dto.breed?.breedId,
    gender: sexLabel(dto.sex),
    neutered: dto.isNeutered == null ? '' : dto.isNeutered ? '완료' : '안 함',
    age: ageLabel(dto.age),
    weight: dto.weight == null ? '' : `${dto.weight}kg`,
    photo: mediaId ? `/api/media/${mediaId}` : '',
    mediaId,
    birth: dto.birth ?? '',
  };
}

async function listCatalog() {
  try {
    const catalog = await listPetCatalog();
    if (!catalog.species.length) {
      return { ok: false as const, message: '종 목록이 없습니다.' };
    }
    return { ok: true as const, catalog };
  } catch {
    return { ok: false as const, message: '종과 품종 목록을 불러오지 못했습니다.' };
  }
}

function petBody(draft: PetDraft) {
  return {
    name: draft.name,
    speciesId: draft.speciesId,
    breedId: draft.breedId,
    sex: draft.sex,
    isNeutered: draft.neutered,
    weight: draft.weight,
    birth: draft.birth,
    ...(draft.profileMediaId === undefined ? {} : { profileMediaId: draft.profileMediaId }),
  };
}

async function createPet(session: ApiSession, draft: PetDraft) {
  const { headers } = bearer(session.token);
  const response = await springFetch.post<PetDto>(matchApiUrl.pet.pets, petBody(draft), {
    headers: { ...headers, ...(draft.requestKey ? { 'Idempotency-Key': draft.requestKey } : {}) },
  });
  const petId = response.data?.petId;
  if (!response.success || !petId) {
    return { ok: false as const, message: response.message || '반려동물을 등록하지 못했습니다.' };
  }
  return { ok: true as const, petId };
}

function petListFailure(code: number | string, message: string) {
  if (code === 'SESSION_REPLACED') {
    return { ok: false as const, access: 'replaced' as const, message: SESSION_REPLACED_MESSAGE };
  }
  if (
    code === 503 ||
    code === 'AUTH_SERVICE_UNAVAILABLE' ||
    code === 'SERVICE_AUTH_UNAVAILABLE' ||
    code === 'SERVICE_ROUTING_UNAVAILABLE'
  ) {
    return {
      ok: false as const,
      access: 'unavailable' as const,
      message: PETS_UNAVAILABLE_MESSAGE,
    };
  }
  return {
    ok: false as const,
    access: 'error' as const,
    message: message || '반려동물을 불러오지 못했습니다.',
  };
}

async function listPets(session: ApiSession) {
  const response = await springFetch.get<{ content?: PetDto[] }>(matchApiUrl.pet.pets, {
    ...bearer(session.token),
    params: { page: 0, size: 20 },
  });
  if (!response.success) {
    return petListFailure(response.code, response.message);
  }
  const pets = (response.data?.content ?? [])
    .map(mapPet)
    .filter((pet): pet is MyPet => Boolean(pet));
  return { ok: true as const, pets };
}

async function readPet(session: ApiSession, petId: string) {
  const response = await springFetch.get<PetDto>(matchApiUrl.pet.pet(petId), bearer(session.token));
  if (response.code === 404) return { ok: true as const, pet: null };
  if (!response.success) {
    return { ok: false as const, message: response.message || '반려동물을 불러오지 못했습니다.' };
  }
  return { ok: true as const, pet: response.data ? mapPet(response.data) : null };
}

async function updatePet(session: ApiSession, petId: string, draft: PetDraft) {
  const response = await springFetch.patch(
    matchApiUrl.pet.pet(petId),
    petBody(draft),
    bearer(session.token),
  );
  if (!response.success) {
    return { ok: false as const, message: response.message || '반려동물을 수정하지 못했습니다.' };
  }
  return { ok: true as const };
}

async function deletePets(session: ApiSession, petIds: string[]) {
  for (const petId of petIds) {
    const response = await springFetch.delete(
      matchApiUrl.pet.pet(petId),
      undefined,
      bearer(session.token),
    );
    if (!response.success) {
      return { ok: false as const, message: response.message || '반려동물을 삭제하지 못했습니다.' };
    }
  }
  return { ok: true as const };
}

export const springPetAdapter: PetPort = {
  listCatalog,
  listPets,
  createPet,
  readPet,
  updatePet,
  deletePets,
};
