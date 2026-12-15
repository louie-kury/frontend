export type MyPet = {
  id: string;
  name: string;
  species: string;
  breed: string;
  gender: string;
  neutered: string;
  age: string;
  weight: string;
  photo: string;
  mediaId?: string;
  birth?: string;
  speciesId?: string;
  breedId?: string;
};

export type PetSpeciesOption = {
  id: string;
  name: string;
  label: string;
};

export type PetBreedOption = {
  id: string;
  speciesId: string;
  name: string;
};

export function speciesLabel(name: string) {
  if (name === '개' || name === '강아지') return '강아지';
  return name;
}

export type MyProfile = {
  name: string;
  nickname: string;
  phone: string;
  emailLocal: string;
  emailDomain: string;
  zip: string;
  address: string;
  detail: string;
  profilePublic: boolean;
};

export const myProfile: MyProfile = {
  name: '김길동',
  nickname: '뽀미맘',
  phone: '010-1234-5678',
  emailLocal: 'a1234',
  emailDomain: 'naver.com',
  zip: '12345',
  address: '부산시 동구 초량중로 29',
  detail: '0000 3층',
  profilePublic: true,
};

export const myPointBalance = '100,500 P';

export const myPets: MyPet[] = [
  {
    id: 'choco',
    name: '초코',
    species: '강아지',
    breed: '토이푸들',
    gender: '여',
    neutered: '중성화x',
    age: '5세',
    weight: '3kg',
    photo: '/home/pet-poodle.png',
  },
  {
    id: 'dubu',
    name: '두부',
    species: '강아지',
    breed: '말티즈',
    gender: '남',
    neutered: '중성화o',
    age: '3세',
    weight: '4kg',
    photo: '/home/pet-maltese.png',
  },
  {
    id: 'nabi',
    name: '나비',
    species: '고양이',
    breed: '코리안숏헤어',
    gender: '여',
    neutered: '중성화x',
    age: '2세',
    weight: '4kg',
    photo: '/home/pet-nabi.png',
  },
];

export const petGenders = ['남', '여'] as const;
export const petNeuters = ['완료', '진행', '안 함'] as const;

export const myMenuGroups = [
  {
    title: '나의 정보',
    items: [
      { href: '/my/profile', label: '내 정보', hint: '이름, 연락처, 공개 프로필' },
      { href: '/my/profile/edit', label: '내 정보 수정', hint: '닉네임과 소개를 바꿉니다' },
      { href: '/my/pets', label: '반려동물 관리', hint: '등록한 아이를 보거나 추가합니다' },
      { href: '/my/points', label: '포인트', hint: '잔액, 충전, 사용 내역' },
    ],
  },
  {
    title: '상담과 예약',
    items: [
      { href: '/find', label: '병원·수의사 찾기', hint: '가까운 병원과 수의사' },
      { href: '/my/saved', label: '찜한 수의사/병원', hint: '다시 보고 싶은 곳' },
      { href: '/my/consults', label: '상담관리', hint: '끝난 상담과 다시 요청' },
      { href: '/my/reservations', label: '내원예약관리', hint: '대기, 확정, 취소된 예약' },
      { href: '/my/reviews', label: '리뷰관리', hint: '남길 리뷰와 작성한 리뷰' },
    ],
  },
  {
    title: '커뮤니티',
    items: [
      { href: '/community', label: '커뮤니티', hint: '다른 보호자의 이야기' },
      { href: '/notices', label: '공지사항', hint: '서비스 안내' },
      { href: '/my/posts', label: '내가 쓴 글', hint: '게시글, 댓글, 임시저장' },
      { href: '/my/likes', label: '관심 콘텐츠', hint: '좋아요와 저장한 글' },
      { href: '/my/reports', label: '신고 내역', hint: '접수한 신고의 처리 상태' },
    ],
  },
  {
    title: '고객센터',
    items: [
      { href: '/my/inquiries', label: '1:1 문의', hint: '남긴 질문과 답변' },
      { href: '/my/faq', label: 'FAQ', hint: '자주 묻는 질문' },
      { href: '/my/settings', label: '설정', hint: '계정, 알림, 약관' },
    ],
  },
] as const;

export const myMenus = myMenuGroups.flatMap(
  (group): readonly { href: string; label: string; hint: string }[] => group.items,
);

export const pointCharges = [
  { id: 'p10', points: '10,000 포인트', price: '￦ 1,000' },
  { id: 'p20', points: '20,000 포인트', price: '￦ 2,000' },
  { id: 'p30', points: '30,000 포인트', price: '￦ 3,000' },
  { id: 'p50', points: '50,000 포인트', price: '￦ 5,000' },
  { id: 'p100', points: '100,000 포인트', price: '￦ 10,000', popular: true },
  { id: 'p200', points: '200,000 포인트', price: '￦ 20,000' },
  { id: 'p300', points: '300,000 포인트', price: '￦ 30,000' },
  { id: 'p500', points: '500,000 포인트', price: '￦ 50,000' },
  { id: 'p1000', points: '1,000,000 포인트', price: '￦ 100,000' },
] as const;

export const pointPurchases = [
  { id: 'buy-1', date: '2026.02.01', amount: '500P', title: '포인트 충전' },
];

export const pointUses = [
  {
    id: 'use-1',
    at: '2026.10.01 07:23',
    place: '온동물메디컬센터 / 김길동 수의사',
    amount: '1,000P',
    method: '화상+채팅',
    duration: '00:00:02:30',
  },
];

export const refundPlan = [
  { method: '00 신용카드', amount: '50,000원' },
  { method: '00 신용카드', amount: '3,000원' },
  { method: '체크카드', amount: '47,000원' },
];

export type SavedVet = {
  id: string;
  name: string;
  role: string;
  clinic: string;
  address: string;
  rating: string;
  reviews: string;
  tags: string[];
  career: string;
  education: string;
  photo: string;
};

export const savedVets: SavedVet[] = [
  {
    id: 'kim',
    name: '김길동 수의사',
    role: '대표원장',
    clinic: '온동물메디컬센터',
    address: '부산 동구 초량중로 30',
    rating: '4.9',
    reviews: '후기 114개',
    tags: ['강아지 전문', '내과', '호흡기', '간, 담도'],
    career: '00동물병원 원장, 온동물메디컬센터 대표원장',
    education: '00대학교 수의학과 졸업, 임상수의학 내과 석사',
    photo: '/home/vet-doyun.png',
  },
];

export const savedHospitals = [
  {
    id: 'on',
    name: '온동물메디컬센터',
    address: '부산 동구 초량중로 30',
    phone: '070-1233-4567',
    vets: '수의사 5명',
    likes: '51',
    tags: ['슬개골 탈구', '디스크', '호흡기', '심장'],
    badges: ['24시', '주차가능', '응급실'],
    hours: '월요일 10:00 ~ 18:00',
    closed: '매주 화요일, 공휴일은 휴진입니다.',
    site: 'www.abcd.ac.kr',
    intro:
      '내과, 외과, 정형외과, 심장, 신경과 수의사가 진료합니다. 24시간 진료와 응급실 진료를 진행합니다.',
    departments: ['내과 2명', '외과 1명', '신경과 1명', '응급과 1명', '피부과 1명'],
  },
];

export const hospitalVets = [
  { name: '김길동 수의사', role: '대표원장', field: '강아지 전문 · 내과', rating: '4.9' },
  { name: '박길 수의사', role: '원장', field: '외과', rating: '4.7' },
];

export type CareRecord = {
  id: string;
  pet: string;
  date: string;
  time: string;
  method: string;
  symptom: string;
  clinic: string;
  vet: string;
  review: 'ready' | 'draft' | 'done';
};

export const careRecord: CareRecord = {
  id: 'consult-1',
  pet: '초코',
  date: '2026.10.01',
  time: '00:00:02:30',
  method: '화상+채팅',
  symptom: '호흡기',
  clinic: '온동물메디컬센터',
  vet: '김길동',
  review: 'ready',
};

export const chatMessages = [
  { id: '1', who: '보호자', at: '오전 11:11', text: '상태 사진보냅니다.' },
  { id: '2', who: '수의사', at: '오전 11:12', text: '감사합니다.' },
];

export const reviewBody =
  '자꾸 헐떡거리면서 숨쉬어서 화상상담 했어요. 이정도는 더위로 인한것 일 수 있다고 일단 지켜보자고 내원은 안해도 될것 같다고 하셨어요. 대충 봐주시는게 아니라 이전찍은 영상등 있는지도 물어보시고 굉장히 꼼꼼히 봐주셨어요. 정말 믿음이 가는 선생님입니다.';

export type ReservationStatus = 'waiting' | 'confirmed' | 'cancelled';

export const reservations: {
  id: string;
  status: ReservationStatus;
  pet: string;
  breed: string;
  age: string;
  gender: string;
  weight: string;
  requestedAt: string;
  symptom: string;
  clinic: string;
  vet: string;
  visitAt: string;
  memo: string;
  reason?: string;
}[] = [
  {
    id: 'rsv-1',
    status: 'waiting',
    pet: '초코',
    breed: '말티즈',
    age: '5세',
    gender: '여아 (중성화x)',
    weight: '3kg',
    requestedAt: '2026.10.01 07:23',
    symptom: '호흡기',
    clinic: '온동물메디컬센터',
    vet: '김길동',
    visitAt: '2026.10.04 13:00',
    memo: '자꾸 마른 기침을 하고 숨을 가쁘게 내쉬는데 간헐적으로 해요ㅜ',
  },
  {
    id: 'rsv-4',
    status: 'waiting',
    pet: '감자',
    breed: '말티즈',
    age: '4세',
    gender: '남아 (중성화o)',
    weight: '4kg',
    requestedAt: '2026.10.01 08:59',
    symptom: '호흡기',
    clinic: '온동물메디컬센터',
    vet: '김길동',
    visitAt: '2026.10.04 13:00',
    memo: '기침이 잦아요.',
  },
  {
    id: 'rsv-5',
    status: 'waiting',
    pet: '말차',
    breed: '벨지안 쉽도그',
    age: '2세',
    gender: '여아 (중성화x)',
    weight: '18kg',
    requestedAt: '2026.10.01 09:21',
    symptom: '호흡기',
    clinic: '해야 동물병원',
    vet: '선택없음',
    visitAt: '2026.10.02 13:00',
    memo: '숨이 가빠요.',
  },
  {
    id: 'rsv-2',
    status: 'confirmed',
    pet: '초코',
    breed: '말티즈',
    age: '5세',
    gender: '여아 (중성화x)',
    weight: '3kg',
    requestedAt: '2026.10.01 07:23',
    symptom: '호흡기',
    clinic: '온동물메디컬센터',
    vet: '김길동',
    visitAt: '2026.10.04 13:00',
    memo: '자꾸 마른 기침을 하고 숨을 가쁘게 내쉬는데 간헐적으로 해요ㅜ',
  },
  {
    id: 'rsv-3',
    status: 'cancelled',
    pet: '초코',
    breed: '말티즈',
    age: '5세',
    gender: '여아 (중성화x)',
    weight: '3kg',
    requestedAt: '2026.09.20 09:10',
    symptom: '호흡기',
    clinic: '온동물메디컬센터',
    vet: '김길동',
    visitAt: '2026.10.04 13:00',
    memo: '자꾸 마른 기침을 하고 숨을 가쁘게 내쉬는데 간헐적으로 해요ㅜ',
    reason:
      '안녕하세요. 온동물메디컬센터입니다. 원장님 수술이 잡혀서 진료가 불가능합니다. 오전 또는 오후 15시 이후로 잡아주시기 바랍니다. 감사합니다.',
  },
];

export type MyPost = {
  id: string;
  kind: string;
  title: string;
  author: string;
  at: string;
  likes: string;
  draft?: boolean;
};

export const myPosts: MyPost[] = [
  {
    id: 'post-1',
    kind: '일상',
    title: '울 모리랑 오늘 산책 나갔다가 새로운 강쥐 만났음',
    author: '나',
    at: '1시간 전',
    likes: '90',
  },
  {
    id: 'post-2',
    kind: '질문',
    title: '캣타워 추천해줄만한고 있나 울 고양이가 너무 까다로워요',
    author: '나',
    at: '5일 전',
    likes: '2',
  },
  {
    id: 'post-3',
    kind: '일상',
    title: '낙엽밟으면서 산책하니깐 좋네여 제 강쥐도 넘 좋아해요',
    author: '나',
    at: '2026.10.12',
    likes: '0',
    draft: true,
  },
];

export const myComments = [
  {
    id: 'comment-1',
    text: '댓글 예시입니다. 목록 영역 너비 넘을 시 말줄임표 표시',
    author: '나',
    at: '40분 전',
    source: '본문 내용 미리보기',
  },
  {
    id: 'comment-2',
    text: '너무너무 귀여워요',
    author: '나',
    at: '5일 전',
    source: '울 모리랑 오늘 산책 나갔다',
  },
];

export const likedPosts: MyPost[] = [
  { ...myPosts[0], author: '강아지 좋아', id: 'like-post-1', draft: false },
  { ...myPosts[1], author: '고양이 냥냥', id: 'like-post-2', draft: false },
  { ...myPosts[2], author: '산책하는 사람', id: 'like-post-3', draft: false },
];

export const likedComments = [
  {
    id: 'like-comment-1',
    text: '댓글 예시입니다. 목록 영역 너비 넘을 시 말줄임표 표시',
    author: '하이하이',
    at: '40분 전',
    source: '울 모리랑 오늘 산',
  },
  {
    id: 'like-comment-2',
    text: '너무너무 귀여워요',
    author: '멍멍이',
    at: '5일 전',
    source: '오늘 강쥐모임을 갔',
  },
];

export type InquiryStatus = '대기' | '완료' | '임시저장' | '종료';

export const inquiryStatusLabel: Record<InquiryStatus, string> = {
  대기: '답변대기중',
  완료: '답변완료',
  임시저장: '임시저장',
  종료: '문의종료',
};

export type Inquiry = {
  id: string;
  category: string;
  title: string;
  body: string;
  author: string;
  at: string;
  status: InquiryStatus;
};

export const inquiries: Inquiry[] = [
  {
    id: 'inq-pay',
    category: '결제',
    title: '카드 등록이 잘안됩니다.',
    body: '앱 이용 중 오류가 발생하여 서비스 이용이 불편합니다.',
    author: '나',
    at: '2026.10.25 18:45',
    status: '완료',
  },
  {
    id: 'inq-login',
    category: '회원·계정',
    title: '로그인이 되지않습니다.',
    body: '앱에 로그인하려고 하는데 오류가 발생합니다. 비밀번호를 재설정해도 로그인이 되지 않습니다. 확인 부탁드립니다.',
    author: '나',
    at: '2026.10.24 18:45',
    status: '완료',
  },
  {
    id: 'inq-wait',
    category: '결제',
    title: '결제하려하는데 오류가 납니다.',
    body: '결제 화면에서 다음으로 넘어가지 않습니다.',
    author: '나',
    at: '2026.10.23 14:45',
    status: '대기',
  },
  {
    id: 'inq-draft',
    category: '회원·계정',
    title: '회원정보 수정 하고싶습니다.',
    body: '닉네임 수정이 저장되지 않습니다.',
    author: '나',
    at: '2026.10.21 11:00',
    status: '임시저장',
  },
  {
    id: 'inq-closed',
    category: '서비스 이용',
    title: '알림이 오지 않습니다.',
    body: '예약 알림을 받지 못했습니다.',
    author: '나',
    at: '2026.10.20 09:00',
    status: '종료',
  },
];

export const inquiryAnswer = {
  author: '관리자',
  at: '2026.10.25 09:45',
  body: '안녕하세요. 고객센터입니다. 로그인 오류가 지속되는 경우 앱을 최신 버전으로 업데이트한 후 다시 시도해 주세요. 동일한 문제가 발생하면 오류 화면과 함께 다시 문의해 주시기 바랍니다. 감사합니다.',
};

export const inquiryCategories = [
  '전체',
  '회원·계정',
  '서비스 이용',
  '결제',
  '알림',
  '기타',
] as const;

export const faqs = [
  {
    id: 'faq-join',
    category: '회원·계정',
    title: '회원가입은 어떻게 하나요?',
    body: '앱에서 회원가입 또는 소셜 로그인 버튼을 선택한 후 안내에 따라 가입을 진행해 주세요. 필수 정보를 입력하면 서비스를 이용할 수 있습니다.',
  },
  {
    id: 'faq-error',
    category: '서비스 이용',
    title: '앱 이용 중 오류가 발생하면 어떻게 하나요?',
    body: '앱을 최신 버전으로 업데이트한 뒤 다시 시도해 주세요. 같은 오류가 계속되면 1:1 문의에 화면을 첨부해 주세요.',
  },
];

export const settingsGroups = [
  {
    title: '계정',
    items: [
      {
        href: '/my/settings/password',
        label: '비밀번호 재설정',
        hint: '현재 비밀번호를 확인한 뒤 바꿉니다',
      },
      { href: '/my/settings/notifications', label: '알림설정', hint: '예약, 글, 문의 알림' },
      { href: '/my/settings/login', label: '로그인 연동', hint: '연결된 로그인 수단' },
      { href: '/my/settings/withdraw', label: '회원탈퇴', hint: '계정과 기록을 삭제합니다' },
    ],
  },
  {
    title: '약관',
    items: [
      { href: '/my/settings/terms', label: '이용약관', hint: '서비스 이용 조건' },
      { href: '/my/settings/privacy', label: '개인정보 처리방침', hint: '정보를 다루는 기준' },
      { href: '/my/settings/paid', label: '유료이용약관', hint: '결제와 포인트 조건' },
      {
        href: '/my/settings/location',
        label: '위치기반 서비스 이용관리',
        hint: '위치 정보 사용 여부',
      },
    ],
  },
] as const;

export const settingsItems = settingsGroups.flatMap(
  (group): readonly { href: string; label: string; hint: string }[] => group.items,
);

export const notificationItems = [
  {
    id: 'reserve',
    label: '내원 예약 확정/취소 알림',
    hint: '예약 신청한 병원의 확정/취소 알림을 확인할 수 있습니다.',
  },
  { id: 'post', label: '내 게시글', hint: '내 게시글 좋아요, 댓글이 달렸을 경우 알림이 옵니다.' },
  { id: 'comment', label: '댓글', hint: '내 댓글에 좋아요, 대댓글이 달렸을 경우 알림이 옵니다.' },
  { id: 'visit', label: '내원 당일 알림', hint: '내원 예약 당일 1시간 전 알림이 옵니다.' },
  { id: 'inquiry', label: '1:1 문의', hint: '문의글에 답장, 문의 종료 관련 알림이 옵니다.' },
] as const;

export const passwordRules = [
  '영문, 숫자, 특수문자 3가지 조합 8자리 이상 또는 2가지 조합 10자리 이상',
  '허용 특수문자 (! @ # $ % ^ & * )',
  '공백 불가',
  '3자 이상의 연속 또는 중복문자 사용 불가',
];

export const withdrawNotes = [
  '포인트, 상담내역, 후기, 커뮤니티 글 모두 삭제되어 확인할 수 없습니다.',
  '삭제된 정보는 복구할 수 없습니다.',
  '재가입 진행해도 위 내용들은 복구할 수 없습니다.',
  '중요한 내용이 있다면 탈퇴 전 꼭 확인해주세요.',
];
