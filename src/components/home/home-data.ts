export type PetId = 'choco' | 'dubu' | 'nabi';

export type PetTheme = {
  id: string;
  name: string;
  meta: string;
  detail: string;
  greeting: [string, string];
  caption: string;
  captionClassName: string;
  photo: string;
  photoAlt: string;
  background: string;
  panel: string;
  panelBorder: string;
  titleClassName: string;
  emptyCaptionClassName: string;
  actionClassName: string;
  recentTitle: string;
  guardianText: string;
  guardianBubble: string;
  guardianTextClassName: string;
  guardianTail: string;
  vetLabelClassName: string;
  vetText: [string, string];
  mode: 'live' | 'example';
};

export const pets: PetTheme[] = [
  {
    id: 'choco',
    name: '초코',
    meta: '초코 · 토이푸들 · 5세 · 3kg',
    detail: '토이푸들 · 5세 · 3kg',
    greeting: ['오늘 초코는', '어떤 하루였나요?'],
    caption: '사소한 변화도 수의사에게 톡.',
    captionClassName: 'text-white',
    photo: '/home/pet-poodle.png',
    photoAlt: '초코 프로필',
    background: 'bg-[#bc9b96]',
    panel: 'bg-[rgba(186,175,173,0.34)]',
    panelBorder: 'border-white/30',
    titleClassName: 'text-[#f4f7ec]',
    emptyCaptionClassName: 'text-white',
    actionClassName: 'text-white',
    recentTitle: '초코의 최근 대화',
    guardianText: '평소보다 잠을 많이 자는 것 같아요',
    guardianBubble: 'bg-white/38',
    guardianTextClassName: 'text-white',
    guardianTail: '/home/bubble-tail-right.svg',
    vetLabelClassName: 'text-[#c9ddd4]',
    vetText: ['언제부터 잠이 늘었나요?', '식욕과 활동량도 함께 알려주세요.'],
    mode: 'live',
  },
  {
    id: 'dubu',
    name: '두부',
    meta: '두부 · 말티즈',
    detail: '말티즈',
    greeting: ['오늘 두부는', '어떤 하루였나요?'],
    caption: '사소한 변화도 수의사에게 톡.',
    captionClassName: 'text-white',
    photo: '/home/pet-maltese.png',
    photoAlt: '두부 프로필',
    background: 'bg-[#f4b576]',
    panel: 'bg-[#f0b880]',
    panelBorder: 'border-white/30',
    titleClassName: 'text-white',
    emptyCaptionClassName: 'text-[#203832]',
    actionClassName: 'text-white',
    recentTitle: '두부의 최근 대화',
    guardianText: '밥을 평소보다 조금 남기고 있어요',
    guardianBubble: 'bg-[#e0eaf6]',
    guardianTextClassName: 'text-[#203832]',
    guardianTail: '/home/bubble-tail-right-alt.svg',
    vetLabelClassName: 'text-[#d6e6f6]',
    vetText: ['언제부터 식사량이 줄었나요?', '간식과 활동량도 함께 알려주세요.'],
    mode: 'example',
  },
  {
    id: 'nabi',
    name: '나비',
    meta: '나비 · 코리안숏헤어',
    detail: '코리안숏헤어',
    greeting: ['오늘 나비는', '어떤 하루였나요?'],
    caption: '사소한 변화도 수의사에게 톡.',
    captionClassName: 'text-[#eddbeb]',
    photo: '/home/pet-nabi.png',
    photoAlt: '나비 프로필',
    background: 'bg-[#674b6b]',
    panel: 'bg-[#7b6080]',
    panelBorder: 'border-[#947a99]',
    titleClassName: 'text-[#f4f7ec]',
    emptyCaptionClassName: 'text-[#eddbeb]',
    actionClassName: 'text-[#e5ebc8]',
    recentTitle: '나비의 최근 대화',
    guardianText: '요즘 털을 자주 핥는 것 같아요',
    guardianBubble: 'bg-[#f1e2eb]',
    guardianTextClassName: 'text-[#203832]',
    guardianTail: '/home/bubble-tail-right-nabi.svg',
    vetLabelClassName: 'text-[#eddbeb]',
    vetText: ['언제부터 그루밍이 늘었나요?', '피부 변화도 함께 알려주세요.'],
    mode: 'example',
  },
];

export const categories = [
  { label: '밥·간식', icon: '/home/icon-bowl.png', className: 'bg-[#eedfd9]' },
  { label: '피부·털', icon: '/home/icon-brush.png', className: 'bg-[#f5e4d2]' },
  { label: '행동·마음', icon: '/home/icon-ball.png', className: 'bg-[#e9dfeb]' },
  { label: '기타 질문', icon: '/home/icon-chat.png', className: 'bg-[#efe7e1]' },
] as const;

export const stories = [
  {
    name: '초코 보호자',
    time: '10분 전 · 예시',
    topic: '행동·마음',
    topicClassName: 'bg-[#e9dfeb] text-[#674b6b]',
    photo: '/home/pet-maltese.png',
    title: ['평소보다 잠이 늘었을 때,', '무엇을 살펴보셨나요?'],
    body: ['상담 전 식사량과 산책 시간을 적어두니', '아이의 변화를 설명하기가 한결 쉬웠어요.'],
    reaction: '공감 24 · 댓글 8',
  },
  {
    name: '두부 보호자',
    time: '32분 전 · 예시',
    topic: '밥·간식',
    topicClassName: 'bg-[#f5e4d2] text-[#805d3d]',
    photo: '/home/pet-poodle.png',
    title: ['사료를 바꾸기 전,', '상담하며 정리한 질문들'],
    body: ['먹던 사료와 간식, 식사량을 함께 정리해', '수의사 선생님께 질문을 남겼어요.'],
    reaction: '공감 18 · 댓글 5',
  },
] as const;

export const popularCases = [
  {
    rank: '01',
    rankClassName: 'bg-[#e9dfeb] text-[#674b6b]',
    title: ['발을 자꾸 핥는 아이,', '상담 전에 정리한 기록'],
    meta: '피부·털 · 반려견',
  },
  {
    rank: '02',
    rankClassName: 'bg-[#f5e4d2] text-[#805d3d]',
    title: ['새 사료를 먹고 달라진 식사량,', '보호자들이 나눈 질문'],
    meta: '밥·간식 · 반려견',
  },
] as const;

export const vets = [
  {
    name: '한봄 수의사 · 예시',
    field: '피부·털 상담',
    line: '아이의 생활 변화부터 함께 살펴요.',
    photo: '/home/vet-hanbom.png',
  },
  {
    name: '이도윤 수의사 · 예시',
    field: '식이·생활 상담',
    line: '보호자의 작은 질문에도 귀 기울여요.',
    photo: '/home/vet-doyun.png',
  },
] as const;

export const tabs = [
  { id: 'home', label: '홈', icon: '/home/icon-home.png', selected: true },
  { id: 'consult', label: '상담', icon: '/home/icon-chat.png', selected: false },
  { id: 'find', label: '병원·수의사 찾기', icon: '/home/icon-record.png', selected: false },
  { id: 'community', label: '커뮤니티', icon: '/home/icon-brush.png', selected: false },
  { id: 'my', label: '내 반려동물', icon: '/home/icon-my.png', selected: false },
] as const;
