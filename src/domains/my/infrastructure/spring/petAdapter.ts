import { matchApiUrl } from '@/config/apiuri';
import type { PetDraft, PetPort } from '@/domains/my/application/port';
import type { MyPet } from '@/domains/my/domain/catalog';
import type { ApiSession } from '@/lib/apiSession';
import { springFetch } from '@/lib/fetchClients';

type Named = { speciesId?: string; breedId?: string; name?: string };
type Age = { years?: number; months?: number };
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

function mapPet(dto: PetDto): MyPet | null {
  if (!dto.petId || !dto.name) return null;
  return {
    id: dto.petId,
    name: dto.name,
    species: dto.species?.name ?? '',
    breed: dto.breed?.name ?? '',
    gender: sexLabel(dto.sex),
    neutered: dto.isNeutered == null ? '' : dto.isNeutered ? '완료' : '안 함',
    age: ageLabel(dto.age),
    weight: dto.weight == null ? '' : `${dto.weight}kg`,
    photo: '',
    birth: dto.birth ?? '',
  };
}

async function listPets(session: ApiSession) {
  const response = await springFetch.get<{ content?: PetDto[] }>(matchApiUrl.pet.pets, {
    ...bearer(session.token),
    params: { page: 0, size: 20 },
  });
  if (!response.success) {
    return { ok: false as const, message: response.message || '반려동물을 불러오지 못했습니다.' };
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
    {
      name: draft.name,
      sex: draft.sex,
      isNeutered: draft.neutered,
      weight: draft.weight,
      birth: draft.birth,
    },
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
  listPets,
  readPet,
  updatePet,
  deletePets,
};
