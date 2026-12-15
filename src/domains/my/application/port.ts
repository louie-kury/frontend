import type { MyPet, PetBreedOption, PetSpeciesOption } from '@/domains/my/domain/catalog';
import type { ApiSession } from '@/lib/apiSession';
import type { AccountChanges, MemberChanges } from '@/domains/my/domain/profileChanges';

export type ProfileSnapshot = {
  accountId: string;
  nickname: string;
  statusMessage: string;
  profileImageUrl: string;
  profileMediaId?: string;
};

export type AccountSnapshot = {
  accountId: string;
  name: string;
  phoneNumber: string | null;
  address: string | null;
  email: string;
};

export type AccountPort = {
  updateAccount(
    session: ApiSession,
    changes: AccountChanges,
  ): Promise<{ ok: true; account: AccountSnapshot } | { ok: false; message: string }>;
  readAccount(
    session: ApiSession,
  ): Promise<{ ok: true; account: AccountSnapshot } | { ok: false; message: string }>;
};

export type PetDraft = {
  name: string;
  speciesId: string;
  breedId: string;
  sex: 'MALE' | 'FEMALE';
  neutered: boolean;
  weight: number | null;
  birth: string | null;
  profileMediaId?: string | null;
  requestKey?: string;
};

export type PetCatalog = {
  species: PetSpeciesOption[];
  breeds: PetBreedOption[];
};

export type VaccineNameOption = {
  id: string;
  name: string;
};

export type PetVaccination = {
  id: string;
  vaccineNameId: string;
  vaccineName: string;
  vaccinatedOn: string;
  nextVaccinationOn: string;
  hospitalName: string;
  memo: string;
};

export type PetVaccinationDraft = {
  vaccineNameId: string;
  vaccinatedOn: string;
  nextVaccinationOn: string | null;
  hospitalName: string | null;
  memo: string | null;
  requestKey?: string;
};

export type MemberPort = {
  readProfile(
    session: ApiSession,
  ): Promise<{ ok: true; profile: ProfileSnapshot | null } | { ok: false; message: string }>;
  updateProfile(
    session: ApiSession,
    changes: MemberChanges,
  ): Promise<
    | { ok: true; profile: ProfileSnapshot }
    | { ok: false; message: string; outcomeUnknown?: boolean }
  >;
};

export type PetPort = {
  listCatalog(): Promise<{ ok: true; catalog: PetCatalog } | { ok: false; message: string }>;
  listPets(
    session: ApiSession,
  ): Promise<
    | { ok: true; pets: MyPet[] }
    | { ok: false; message: string; access: 'replaced' | 'unavailable' | 'error' }
  >;
  createPet(
    session: ApiSession,
    draft: PetDraft,
  ): Promise<{ ok: true; petId: string } | { ok: false; message: string }>;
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
  listVaccineNames(
    session: ApiSession,
  ): Promise<{ ok: true; vaccines: VaccineNameOption[] } | { ok: false; message: string }>;
  listVaccinations(
    session: ApiSession,
    petId: string,
  ): Promise<{ ok: true; records: PetVaccination[] } | { ok: false; message: string }>;
  createVaccination(
    session: ApiSession,
    petId: string,
    draft: PetVaccinationDraft,
  ): Promise<{ ok: true } | { ok: false; message: string }>;
};
