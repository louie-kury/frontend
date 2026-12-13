import type { AccountPort, MemberPort, PetDraft, PetPort } from '@/domains/my/application/port';
import type { ApiSession } from '@/lib/apiSession';

export function loadAccount(port: AccountPort, session: ApiSession) {
  return port.readAccount(session);
}

export function loadProfile(port: MemberPort, session: ApiSession) {
  return port.readProfile(session);
}

export function saveNickname(port: MemberPort, session: ApiSession, nickname: string) {
  return port.updateNickname(session, nickname);
}

export function loadPetCatalog(port: PetPort) {
  return port.listCatalog();
}

export function loadPets(port: PetPort, session: ApiSession) {
  return port.listPets(session);
}

export function registerPet(port: PetPort, session: ApiSession, draft: PetDraft) {
  return port.createPet(session, draft);
}

export function loadPet(port: PetPort, session: ApiSession, petId: string) {
  return port.readPet(session, petId);
}

export function savePetChanges(port: PetPort, session: ApiSession, petId: string, draft: PetDraft) {
  return port.updatePet(session, petId, draft);
}

export function removePets(port: PetPort, session: ApiSession, petIds: string[]) {
  return port.deletePets(session, petIds);
}
