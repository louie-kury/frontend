export const communityFeedPlaceholder = '/community/feed-placeholder.svg';

export const boardCategories = ['전체', '일상', '정보', '질문', '자랑'] as const;

export type BoardCategory = Exclude<(typeof boardCategories)[number], '전체'>;

export type BoardRole = 'user' | 'hospital' | 'vet' | 'admin';

export type BoardAuthor = {
  id: string;
  name: string;
  role: BoardRole;
  photo: string;
  mine?: boolean;
  clinic?: string;
  title?: string;
  field?: string;
};

export type BoardPet = {
  name: string;
  species: string;
  photo?: string;
};

export type BoardShare = {
  symptom: string;
  method: string;
  date: string;
};

export type BoardPost = {
  id: string;
  authorId: string;
  authorName?: string;
  authorMemberUuid?: string;
  mine?: boolean;
  category: string;
  title: string;
  body: string;
  pet?: BoardPet;
  at: string;
  edited?: boolean;
  likes: number;
  likedByMe?: boolean | null;
  comments: number;
  image?: boolean;
  images?: string[];
  profileImage?: string;
  petImage?: string;
  share?: BoardShare;
};

export type BoardComment = {
  id: string;
  postId: string;
  parentId?: string;
  authorId: string;
  body: string;
  at: string;
  likes: number;
};

export type NoticeKind = 'service' | 'hospital';

export type BoardNotice = {
  id: string;
  kind: NoticeKind;
  title: string;
  summary: string;
  body: string;
  author: string;
  date: string;
  unread?: boolean;
  edited?: boolean;
  likes: number;
  files?: string[];
};

const walkBody =
  '울 모리랑 오늘 산책 나갔다가 새로운 강쥐 만났음 너무 잘 뛰어놀아서 귀엽더라 울 모리랑 오늘 산책 나갔다가 새로운 강쥐 만났음 너무 잘 뛰어놀아서 귀엽더라 울 모리랑 오늘 산책 나갔다가 새로운 강쥐 만났음 너무 잘 뛰어놀아서 귀엽더라 너무 힐링이였음 진짜 최고야 울 모리랑 오늘 산책 나갔다가 새로운 강쥐 만났음 너무 잘 뛰어놀아서 귀엽더라';

const pawBody =
  '강아지가 발을 자주 핥는다면? 발가락 사이 피부도 한번 확인해 주세요! 피부가 붉어지거나 평소보다 핥는 횟수가 늘었다면 피부염일 수 있어요.';

const mori = { name: '모리', species: '강아지', photo: '/home/pet-poodle.png' };
const kong = { name: '콩이', species: '강아지', photo: '/home/pet-maltese.png' };
const nabi = { name: '나비', species: '고양이', photo: '/home/pet-nabi.png' };
const choco = { name: '초코', species: '강아지', photo: '/consult/pet-choco.png' };
const dogs = { name: '강아지', species: '강아지', photo: '/community/paw.svg' };

export const boardAuthors: BoardAuthor[] = [
  {
    id: 'snack',
    name: '간식냠냠',
    role: 'user',
    mine: true,
    photo: '/community/avatars/snack.svg',
  },
  { id: 'dogfan', name: '강아지 좋아', role: 'user', photo: '/community/avatars/dogfan.svg' },
  {
    id: 'hospital',
    name: '00동물병원(adm**)',
    role: 'hospital',
    clinic: '00동물병원',
    photo: '/community/avatars/hospital.svg',
  },
  {
    id: 'vet',
    name: '김길동 수의사',
    role: 'vet',
    clinic: '00동물병원',
    title: '대표원장',
    field: '강아지전문 외 2개 진료',
    photo: '/community/avatars/vet.svg',
  },
  { id: 'admin', name: '관리자', role: 'admin', photo: '/community/avatars/admin.svg' },
];

export const boardPosts: BoardPost[] = [
  {
    id: 'walk',
    authorId: 'snack',
    category: '일상',
    title: '모리랑 나간 산책',
    body: walkBody,
    pet: mori,
    at: '1시간 전',
    edited: true,
    likes: 100,
    comments: 90,
  },
  {
    id: 'play',
    authorId: 'dogfan',
    category: '일상',
    title: '콩이의 첫 잔디',
    body: '콩이가 오늘 처음 잔디를 밟았어요. 냄새 맡느라 한 걸음도 못 갔습니다.',
    pet: kong,
    at: '6일 전',
    likes: 100,
    comments: 90,
  },
  {
    id: 'paws',
    authorId: 'hospital',
    category: '정보',
    title: '발을 자주 핥는다면',
    body: pawBody,
    pet: dogs,
    at: '3일 전',
    likes: 100,
    comments: 90,
  },
  {
    id: 'guide',
    authorId: 'vet',
    category: '정보',
    title: '핥는 횟수가 늘었다면',
    body: pawBody,
    pet: dogs,
    at: '3일 전',
    likes: 100,
    comments: 90,
  },
  {
    id: 'notice-tip',
    authorId: 'admin',
    category: '정보',
    title: '돌봄 안내',
    body: '내용이 들어가는 영역입니다. 내용이 들어가는 영역입니다. 내용이 들어가는 영역입니다.',
    pet: { name: '반려동물', species: '반려동물', photo: '/community/paw.svg' },
    at: '6일 전',
    likes: 100,
    comments: 90,
  },
  {
    id: 'tower',
    authorId: 'snack',
    category: '질문',
    title: '까다로운 나비의 캣타워',
    body: '캣타워 추천해줄만한고 있나 울 고양이가 너무 까다로워요.',
    pet: nabi,
    at: '5일 전',
    likes: 2,
    comments: 2,
  },
  {
    id: 'share-breath',
    authorId: 'dogfan',
    category: '정보',
    title: '초코 호흡기 상담',
    body: '상담 내용 원문은 올리지 않았어요.',
    pet: choco,
    at: '2시간 전',
    likes: 12,
    comments: 1,
    share: { symptom: '호흡기', method: '화상 상담', date: '2026.10.01' },
  },
];

export const boardComments: BoardComment[] = [
  {
    id: 'c1',
    postId: 'walk',
    authorId: 'snack',
    body: '댓글 많이 달아주세요',
    at: '40분 전',
    likes: 0,
  },
  {
    id: 'c2',
    postId: 'walk',
    parentId: 'c1',
    authorId: 'vet',
    body: '강아지가 아주 귀엽네요',
    at: '45분 전',
    likes: 99,
  },
  {
    id: 'c3',
    postId: 'walk',
    parentId: 'c1',
    authorId: 'snack',
    body: '감사해요',
    at: '44분전',
    likes: 0,
  },
  {
    id: 'c4',
    postId: 'share-breath',
    authorId: 'vet',
    body: '비슷한 증상 분류네요. 상담 내용은 여기에 적지 않아도 돼요.',
    at: '1시간 전',
    likes: 3,
  },
];

export const draftPost = {
  category: '일상' as BoardCategory,
  body: '오늘 강아지랑 애견놀이터 갔는데 너무너무 재미있었다.',
};

export const boardNotices: BoardNotice[] = [
  {
    id: 'server',
    kind: 'service',
    title: '앱 버전 업그레이드로 인한 서버 점검 시간 안내',
    summary: '앱 버전 업그레이드로 인한 서버 점검 시간 안내 사항',
    body: '공지사항 상세 내용입니다. 공지사항 상세 내용입니다. 공지사항 상세 내용입니다. 공지사항 상세 내용입니다.',
    author: '관리자',
    date: '2026.10.24',
    unread: true,
    edited: true,
    likes: 100,
    files: ['서버공지.pdf', '서버공지2.pdf'],
  },
  {
    id: 'privacy',
    kind: 'service',
    title: '개인정보처리방침 변경 안내',
    summary: '개인정보처리 방침 제목 영역 너비를 넘을 시 말줄임표...',
    body: '개인정보처리방침이 변경되었습니다. 변경된 내용을 확인해 주세요.',
    author: '관리자',
    date: '2026.10.24',
    likes: 0,
  },
  {
    id: 'holiday',
    kind: 'hospital',
    title: '개인 사정으로 인한 휴무 안내',
    summary: '개인 사정으로 인한 제목 영역 너비를 넘을 시 말줄임표...',
    body: '행복한 동물병원은 개인 사정으로 휴무합니다. 진료 일정은 병원 안내를 확인해 주세요.',
    author: '행복한 동물병원',
    date: '2026.10.24',
    unread: true,
    edited: true,
    likes: 100,
  },
];

export function boardAuthor(id: string) {
  return boardAuthors.find((author) => author.id === id);
}

export function boardPost(id: string) {
  return boardPosts.find((post) => post.id === id);
}

export function commentsFor(postId: string) {
  return boardComments.filter((comment) => comment.postId === postId);
}

export function postsByAuthor(authorId: string) {
  return boardPosts.filter((post) => post.authorId === authorId);
}

export function boardNotice(id: string) {
  return boardNotices.find((notice) => notice.id === id);
}
