import type { MemberPort, PetPort } from '@/domains/my/application/port';
import { springMemberAdapter } from '@/domains/my/infrastructure/spring/memberAdapter';
import { springPetAdapter } from '@/domains/my/infrastructure/spring/petAdapter';

export const memberGateway: MemberPort = springMemberAdapter;
export const petGateway: PetPort = springPetAdapter;
