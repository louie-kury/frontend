import type { MyPet } from '@/domains/my/domain/catalog';
import type { ApiSession } from '@/lib/apiSession';

export type ProfileSnapshot = {
  accountId: string;
  nickname: string;
  statusMessage: string;
  profileImageUrl: string;
};

export type PetDraft = {
  name: string;
  sex: 'MALE' | 'FEMALE';
  neutered: boolean;
  weight: number | null;
  birth: string | null;
};

export type MemberPort = {
  readProfile(
    session: ApiSession,
  ): Promise<{ ok: true; profile: ProfileSnapshot | null } | { ok: false; message: string }>;
  updateNickname(
    session: ApiSession,
    nickname: string,
  ): Promise<{ ok: true; profile: ProfileSnapshot } | { ok: false; message: string }>;
};

export type PetPort = {
  listPets(
    session: ApiSession,
  ): Promise<{ ok: true; pets: MyPet[] } | { ok: false; message: string }>;
  readPet(
    session: ApiSession,
    petId: string,
  ): Promise<{ ok: true; pet: MyPet | null } | { ok: false; message: string }>;
  updatePet(
    session: ApiSession,
    petId: string,
    draft: PetDraft,
  ): Promise<{ ok: true } | { ok: false; message: string }>;
  deletePets(
    session: ApiSession,
    petIds: string[],
  ): Promise<{ ok: true } | { ok: false; message: string }>;
};
