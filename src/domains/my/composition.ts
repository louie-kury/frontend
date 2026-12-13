import type { AccountPort, MemberPort, PetPort } from '@/domains/my/application/port';
import { springAccountAdapter } from '@/domains/my/infrastructure/spring/accountAdapter';
import { springMemberAdapter } from '@/domains/my/infrastructure/spring/memberAdapter';
import { springPetAdapter } from '@/domains/my/infrastructure/spring/petAdapter';

export const memberGateway: MemberPort = springMemberAdapter;
export const accountGateway: AccountPort = springAccountAdapter;
export const petGateway: PetPort = springPetAdapter;
