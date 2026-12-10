import { pets, type PetId } from '@/components/home/home-data';

export const departments = ['내과', '외과', '피부과', '안과', '영상의학과'] as const;

export const criteriaOptions = ['거리순', '평점순'] as const;

export const symptomOptions = ['호흡기', '소화기', '호흡기 · 소화기'] as const;

export const methodOptions = [
  { id: 'voice', label: '음성 상담', icon: 'icon-voice.svg' },
  { id: 'video', label: '화상 상담', icon: 'icon-camera.svg' },
  { id: 'chat', label: '채팅 상담', icon: 'icon-chat.svg' },
] as const;

export type ConsultMethod = (typeof methodOptions)[number]['id'];

export type ConsultPlace = {
  id: string;
  name: string;
  line: string;
};

export const consultPlaces: ConsultPlace[] = [
  { id: 'busan-univ', name: '00대학교', line: '부산시 0구 00로 123' },
  { id: 'daegu-univ', name: '00대학교', line: '대구시 00구 000로 456' },
  { id: 'daejeon-univ', name: '00대학교', line: '대전시 0000구 00로 789' },
  { id: 'seoul-univ', name: '00대학교', line: '서울시 0구 00000로 147' },
];

export type RecentAddress = {
  id: string;
  name: string;
  line: string;
  current?: boolean;
};

export const recentAddressSeed: RecentAddress[] = [
  { id: 'home', name: '우리집', line: '부산시 0구 00로 1', current: true },
  { id: 'campus', name: '00 대학교', line: '부산 00구 00로 123' },
  { id: 'station', name: '00역', line: '부산 00구 00로 123' },
];

export const dummyMatchRequestUuid = 'dummy-match';

export const matchedVet = {
  name: '김길동 수의사',
  field: '강아지 전문 · 내과전문',
  clinic: '온동물메디컬센터',
  address: '부산 동구 초량중로 30',
  photo: '/consult/video-scene.png',
};

export function consultPet(id: string, name?: string) {
  const pet = pets.find((item) => item.id === (id as PetId));
  if (pet) {
    return { id: pet.id, name: pet.name, meta: pet.meta };
  }
  const label = name?.trim() || '반려동물';
  return { id, name: label, meta: label };
}
