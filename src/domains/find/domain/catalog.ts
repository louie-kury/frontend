export const findRegions = ['부산', '서울', '대구'] as const;
export const findDistricts = ['전체', '동구', '중구', '부산진구'] as const;
export const hospitalSorts = ['찜한순', '최단 거리순', '평점높은순', '평점낮은순'] as const;
export const vetSorts = ['평점높은순', '평점낮은순', '후기많은순', '후기작은순'] as const;
export const visitSubjects = ['내과', '외과', '신경과', '응급과', '피부과'] as const;
export const visitSymptoms = ['호흡기', '소화기', '피부', '심장', '슬개골'] as const;

export type HospitalHours = {
  open: string;
  close: string;
  breakStart?: string;
  breakEnd?: string;
};

function dayHours(
  open: string,
  close: string,
  breakStart?: string,
  breakEnd?: string,
): HospitalHours {
  return { open, close, breakStart, breakEnd };
}

export const findPets = [
  { id: 'choco', name: '초코', breed: '말티즈' },
  { id: 'matcha', name: '말차', breed: '벨지안 쉽도그' },
  { id: 'berry', name: '딸기', breed: '래브라도 리트리버' },
  { id: 'bori', name: '보리', breed: '말티즈' },
] as const;

const intro =
  '최선을 다하는 병원 온동물메디컬센터입니다. 내과, 외과, 정형외과, 심장, 신경과등 각 세부분야의 실력있는 전문 수의사 선생님이 계십니다. 24시간 진료를 진행하며 응급실이 구비되어있어 응급환자의 진료를 진행할 수 있습니다. 우리아이를 진료한다는 마음가짐으로 모든 진료를 성심성의껏 진료하겠습니다.';

export type FindHospital = {
  id: string;
  name: string;
  address: string;
  photo: string;
  latitude: number;
  longitude: number;
  vets: number;
  likes: number;
  rating: string;
  badges: string[];
  phone: string;
  hours: string;
  closed: string;
  site: string;
  intro: string;
  departments: string[];
  week: Array<HospitalHours | null>;
};

export const findHospitals: FindHospital[] = [
  {
    id: 'on',
    name: '온동물메디컬센터',
    address: '부산 동구 초량중로 30',
    photo: '/home/hospital.png',
    latitude: 35.1168,
    longitude: 129.0412,
    vets: 3,
    likes: 4,
    rating: '4.6',
    badges: ['24시', '주차가능', '응급실'],
    phone: '070-1233-4567',
    hours: '월요일 10:00 ~ 18:00',
    closed: '매주 화요일, 공휴일은 휴진입니다.',
    site: 'www.abcd.ac.kr',
    intro,
    departments: ['내과 2명', '외과 1명', '신경과 1명', '응급과 1명', '피부과 1명'],
    week: [
      dayHours('10:00', '18:00', '12:00', '13:00'),
      dayHours('10:00', '18:00', '12:00', '13:00'),
      null,
      dayHours('10:00', '18:00', '12:00', '13:00'),
      dayHours('10:00', '18:00', '12:00', '13:00'),
      dayHours('10:00', '18:00', '12:00', '13:00'),
      dayHours('10:00', '18:00', '12:00', '13:00'),
    ],
  },
  {
    id: 'hae',
    name: '해동물메디컬센터',
    address: '부산 동구 초량중로 34',
    photo: '/home/hospital.png',
    latitude: 35.1174,
    longitude: 129.0421,
    vets: 3,
    likes: 2,
    rating: '4.2',
    badges: ['24시', '주차가능'],
    phone: '070-2222-3333',
    hours: '월요일 09:00 ~ 19:00',
    closed: '일요일 휴진입니다.',
    site: 'www.hae.example',
    intro,
    departments: ['내과 1명', '외과 1명'],
    week: [
      null,
      dayHours('09:00', '19:00', '12:00', '13:00'),
      dayHours('09:00', '19:00', '12:00', '13:00'),
      dayHours('09:00', '19:00', '12:00', '13:00'),
      dayHours('09:00', '19:00', '12:00', '13:00'),
      dayHours('09:00', '19:00', '12:00', '13:00'),
      dayHours('09:00', '19:00', '12:00', '13:00'),
    ],
  },
  {
    id: 'allday',
    name: '24시동물메디컬센터',
    address: '부산 동구 초량중로 36',
    photo: '/home/hospital.png',
    latitude: 35.118,
    longitude: 129.043,
    vets: 3,
    likes: 1,
    rating: '4.8',
    badges: ['24시'],
    phone: '070-4444-5555',
    hours: '매일 00:00 ~ 24:00',
    closed: '연중무휴입니다.',
    site: 'www.allday.example',
    intro,
    departments: ['응급과 2명'],
    week: Array.from({ length: 7 }, () => dayHours('00:00', '24:00')),
  },
];

export type FindVet = {
  id: string;
  name: string;
  hospitalId: string;
  role: string;
  rating: string;
  reviews: number;
  tags: string[];
  field: string;
  hours: string;
  career: string;
  education: string;
};

export function matchesRatingSearch(rating: string, keyword: string) {
  const query = keyword.replace(/평점/g, '').replace(/점/g, '').trim();
  if (!query) return false;
  if (rating.includes(query)) return true;
  const value = Number(rating);
  const asked = Number(query);
  if (!Number.isFinite(value) || !Number.isFinite(asked)) return false;
  if (query.includes('.')) return Math.abs(value - asked) < 0.05;
  return Math.floor(value) === Math.floor(asked);
}

export const findVets: FindVet[] = [
  {
    id: 'kim',
    name: '김길동 수의사',
    hospitalId: 'on',
    role: '대표원장',
    rating: '4.9',
    reviews: 114,
    tags: ['강아지 전문', '내과', '호흡기', '간, 담도'],
    field: '내과전문',
    hours: '13:00~15:00 상담 가능',
    career: '***메디컬센터 과장 00동물병원 원장 (현) 온동물메디컬센터 대표원장',
    education:
      '00대학교 수의학과 졸업 00대학교 임상수의학 내과 석사 졸업 00대학교 임상수의학 내과 박사 수료',
  },
  {
    id: 'soon',
    name: '김길순 수의사',
    hospitalId: 'on',
    role: '원장',
    rating: '4.7',
    reviews: 80,
    tags: ['강아지 전문', '내과'],
    field: '내과전문',
    hours: '13:00~15:00 상담 가능',
    career: '온동물메디컬센터 원장',
    education: '00대학교 수의학과 졸업',
  },
  {
    id: 'jin',
    name: '김진 수의사',
    hospitalId: 'on',
    role: '과장',
    rating: '4.6',
    reviews: 40,
    tags: ['외과', '골절'],
    field: '외과',
    hours: '상담 예약',
    career: '온동물메디컬센터 과장',
    education: '00대학교 수의학과 졸업',
  },
  {
    id: 'park',
    name: '박길 수의사',
    hospitalId: 'on',
    role: '원장',
    rating: '4.7',
    reviews: 54,
    tags: ['외과', '골절', '관절질환'],
    field: '외과',
    hours: '상담 예약',
    career: '온동물메디컬센터 원장',
    education: '00대학교 수의학과 졸업',
  },
  {
    id: 'no',
    name: '노진구 수의사',
    hospitalId: 'on',
    role: '원장',
    rating: '4.3',
    reviews: 21,
    tags: ['신경과', '발작,경련'],
    field: '신경과',
    hours: '상담 예약',
    career: '온동물메디컬센터 원장',
    education: '00대학교 수의학과 졸업',
  },
];

export type VetReview = {
  id: string;
  vetId: string;
  author: string;
  at: string;
  edited?: boolean;
  body: string;
  rating: number;
};

const longReview =
  '저희집 강아지가 밥을 먹으면 자꾸 토하고 기침을 해서 급하게 상담을 요청했는데 선생님이 꼼꼼하게 내용 듣고 체크해서 내원하는게 좋을 것 같다고 해서 방문했고 방문해서도 너무 잘봐주셨습니다. 감사합니다.';

const breathReview =
  '자꾸 헐떡거리면서 숨쉬어서 화상상담 했어요. 이정도는 더위로 인한것 일 수 있다고 일단 지켜보자고 내원은 안해도 될것 같다고 하셨어요. 대충 봐주시는게 아니라 이전찍은 영상등 있는지도 물어보시고 굉장히 꼼꼼히 봐주셨어요. 정말 믿음이 가는 선생님입니다.';

export const vetReviews: VetReview[] = [
  {
    id: 'choco-mom',
    vetId: 'kim',
    author: '초코맘마먹자',
    at: '2026.10.19',
    body: longReview,
    rating: 5,
  },
  { id: 'concon', vetId: 'kim', author: '콘콘', at: '2026.10.19', body: breathReview, rating: 5 },
  { id: 'potato', vetId: 'kim', author: '감자', at: '2026.10.19', body: breathReview, rating: 4 },
  {
    id: 'goguma',
    vetId: 'kim',
    author: '고구마',
    at: '2026.10.19',
    edited: true,
    body: breathReview,
    rating: 5,
  },
];

function minutesOf(value: string) {
  const [hour, minute] = value.split(':').map(Number);
  return hour * 60 + minute;
}

function clockOf(minutes: number) {
  const hour = Math.floor(minutes / 60);
  const minute = minutes % 60;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export function dateKey(date: Date) {
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

export function hospitalDayHours(hospital: FindHospital, date: Date) {
  return hospital.week[date.getDay()] ?? null;
}

export function hospitalSlots(hospital: FindHospital, date: Date, now = new Date()) {
  const hours = hospitalDayHours(hospital, date);
  if (!hours) return [];
  const slots: { time: string; disabled: boolean }[] = [];
  const open = minutesOf(hours.open);
  const close = minutesOf(hours.close);
  const breakStart = hours.breakStart ? minutesOf(hours.breakStart) : null;
  const breakEnd = hours.breakEnd ? minutesOf(hours.breakEnd) : null;
  const cutoff = now.getTime() + 30 * 60 * 1000;
  for (let minute = open; minute < close; minute += 60) {
    if (breakStart != null && breakEnd != null && minute >= breakStart && minute < breakEnd)
      continue;
    const slot = new Date(
      date.getFullYear(),
      date.getMonth(),
      date.getDate(),
      Math.floor(minute / 60),
      minute % 60,
    );
    slots.push({ time: clockOf(minute), disabled: slot.getTime() < cutoff });
  }
  return slots;
}

export function firstBookableDate(hospital: FindHospital, now = new Date()) {
  const start = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  for (let offset = 0; offset < 62; offset += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + offset);
    if (hospitalSlots(hospital, date, now).some((slot) => !slot.disabled)) return date;
  }
  return start;
}

export function findHospital(id: string) {
  return findHospitals.find((item) => item.id === id);
}

export function findVet(id: string) {
  return findVets.find((item) => item.id === id);
}

export function vetsAt(hospitalId: string) {
  return findVets.filter((item) => item.hospitalId === hospitalId);
}

export function reviewsFor(vetId: string) {
  return vetReviews.filter((item) => item.vetId === vetId);
}

export function vetReview(id: string) {
  return vetReviews.find((item) => item.id === id);
}
