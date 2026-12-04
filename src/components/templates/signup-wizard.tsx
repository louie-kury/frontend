'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { registerCaregiver } from '@/actions/signupAction';
import { AuthIcon } from '@/components/auth/auth-icon';
import {
  AuthHeader,
  CheckBox,
  FieldLabel,
  PrimaryButton,
  StepProgress,
  TextField,
} from '@/components/auth/auth-ui';
import { PostcodeModal } from '@/components/molecules/postcode-modal';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

const TERMS = [
  {
    id: 'age',
    required: true,
    title: '만 14세 이상입니다',
    body: '이 서비스는 만 14세 이상만 이용할 수 있어요. 보호자 계정으로 반려동물 상담을 진행한다는 확인입니다.',
  },
  {
    id: 'service',
    required: true,
    title: '서비스 이용 약관',
    body: '계정으로 상담을 신청하고 수의사와 대화를 나눌 수 있어요. 다른 사람의 정보를 대신 입력하거나 상담 내용을 허락 없이 공유하는 행위는 제한됩니다.',
  },
  {
    id: 'privacy',
    required: true,
    title: '개인정보 수집·이용',
    body: '상담과 계정 관리를 위해 이름, 연락처, 이메일, 주소, 닉네임과 반려동물 정보를 수집해요. 탈퇴 후 법령이 정한 기간이 지나면 삭제합니다.',
  },
  {
    id: 'location',
    required: true,
    title: '위치기반서비스 이용약관',
    body: '주소는 가까운 상담 연결이 필요할 때 사용해요. 실시간 위치는 추적하지 않아요.',
  },
  {
    id: 'share',
    required: true,
    title: '상담 진행을 위한 개인정보 제공 동의',
    body: '상담이 시작되면 담당 수의사에게 상담에 필요한 보호자와 반려동물 정보가 전달돼요.',
  },
  {
    id: 'chat',
    required: true,
    title: '상담 채팅 수집·저장',
    body: '상담 중 주고받은 메시지는 기록 확인과 분쟁 대응을 위해 저장돼요.',
  },
  {
    id: 'marketing',
    required: false,
    title: '이벤트/혜택/마케팅 알림 동의',
    body: '새 기능과 혜택 소식을 받아볼 수 있어요. 동의하지 않아도 가입과 상담은 그대로 이용할 수 있어요.',
  },
] as const;

const REQUIRED_TERMS = TERMS.filter((term) => term.required);
const OPTIONAL_TERM = TERMS.find((term) => !term.required)!;
const DOMAINS = ['gmail.com', 'naver.com', 'daum.net', '직접 입력'];
const BREEDS = [
  '치오버네스크 로므네스크 미오리티크',
  '말티즈',
  '푸들',
  '코리안숏헤어',
  '직접 입력',
];
const SPECIES = ['강아지', '고양이', '기타'];
const PET_GENDERS = ['여아', '남아', '모름'];

const AUTO_NEXT_DELAY_MS = 1000;

const STEPS = [
  'terms',
  'loginId',
  'password',
  'name',
  'nickname',
  'phone',
  'email',
  'zip',
  'street',
  'detail',
  'privacy',
  'petName',
  'petKind',
  'petGender',
  'petBody',
  'petAge',
  'done',
] as const;

type Step = (typeof STEPS)[number];

const STEP_LABEL: Record<Step, string> = {
  terms: '약관',
  loginId: '아이디',
  password: '비밀번호',
  name: '이름',
  nickname: '닉네임',
  phone: '연락처',
  email: '이메일',
  zip: '우편번호',
  street: '주소',
  detail: '상세주소',
  privacy: '공개 설정',
  petName: '이름',
  petKind: '종류',
  petGender: '성별',
  petBody: '건강',
  petAge: '나이',
  done: '완료',
};

function hasRepeatOrSequence(password: string) {
  if (/(.)\1\1/.test(password)) {
    return true;
  }
  const codes = [...password].map((char) => char.codePointAt(0) ?? 0);
  for (let index = 0; index < codes.length - 2; index += 1) {
    if (codes[index + 1] === codes[index] + 1 && codes[index + 2] === codes[index + 1] + 1) {
      return true;
    }
  }
  return false;
}

function passwordChecks(password: string) {
  const started = password.length > 0;
  const kinds = [/[A-Za-z]/, /\d/, /[!@#$%^&*]/].filter((pattern) => pattern.test(password)).length;
  return {
    started,
    combination: (kinds >= 3 && password.length >= 8) || (kinds >= 2 && password.length >= 10),
    allowed: started && !/[^A-Za-z0-9!@#$%^&*]/.test(password),
    noSpace: started && !/\s/.test(password),
    noRun: started && !hasRepeatOrSequence(password),
  };
}

function PasswordRule({
  met,
  started,
  children,
}: {
  met: boolean;
  started: boolean;
  children: string;
}) {
  const tone = !started
    ? 'text-[#8d7266]'
    : met
      ? 'font-medium text-[#4e3b3d]'
      : 'font-medium text-[#c4513a]';
  return (
    <p className={`flex items-start gap-1.5 ${tone}`}>
      <span aria-hidden className="w-3 shrink-0">
        {started && met ? '✓' : '·'}
      </span>
      <span>
        {children}
        <span className="sr-only">{started ? (met ? ' 충족' : ' 미충족') : ' 입력 전'}</span>
      </span>
    </p>
  );
}

function Appear({ order, children }: { order: number; children: React.ReactNode }) {
  return (
    <div className="signup-field" style={{ animationDelay: `${order * 70}ms` }}>
      {children}
    </div>
  );
}

function ChoiceRow({
  value,
  options,
  onChange,
}: {
  value: string;
  options: string[];
  onChange: (value: string) => void;
}) {
  return (
    <div className="flex gap-2">
      {options.map((item) => (
        <button
          key={item}
          type="button"
          onClick={() => onChange(item)}
          className={`h-[54px] flex-1 rounded-[10px] border text-sm font-medium ${
            value === item
              ? 'border-[#4e3b3d] bg-[#4e3b3d] text-white'
              : 'border-[#e6d8d2] bg-white'
          }`}
        >
          {item}
        </button>
      ))}
    </div>
  );
}

export function SignupWizard({ social }: { social: boolean }) {
  const router = useRouter();
  const steps = social ? STEPS.filter((item) => item !== 'password') : [...STEPS];
  const [step, setStep] = useState<Step>('terms');
  const [required, setRequired] = useState<boolean[]>(REQUIRED_TERMS.map(() => false));
  const [optional, setOptional] = useState(false);
  const [openTerm, setOpenTerm] = useState<string | null>(null);
  const [loginId, setLoginId] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginIdError, setLoginIdError] = useState('');
  const [name, setName] = useState('');
  const [nickname, setNickname] = useState('');
  const [phone, setPhone] = useState('');
  const [emailLocal, setEmailLocal] = useState('');
  const [domainChoice, setDomainChoice] = useState('');
  const [postcodeOpen, setPostcodeOpen] = useState(false);
  const [domainCustom, setDomainCustom] = useState('');
  const [zip, setZip] = useState('');
  const [address, setAddress] = useState('');
  const [detail, setDetail] = useState('');
  const [profilePublic, setProfilePublic] = useState(true);
  const [petName, setPetName] = useState('');
  const [species, setSpecies] = useState('');
  const [breed, setBreed] = useState('');
  const [petGender, setPetGender] = useState('');
  const [neutered, setNeutered] = useState('');
  const [weight, setWeight] = useState('');
  const [birthday, setBirthday] = useState('');
  const [birthdayUnknown, setBirthdayUnknown] = useState(false);
  const [age, setAge] = useState('');
  const [ageUnknown, setAgeUnknown] = useState(false);
  const [primaryPet, setPrimaryPet] = useState(false);
  const [photo, setPhoto] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState('');

  const passwordState = passwordChecks(password);
  const passwordReady =
    passwordState.combination &&
    passwordState.allowed &&
    passwordState.noSpace &&
    passwordState.noRun;
  const agreedCount = required.filter(Boolean).length;
  const allRequired = agreedCount === REQUIRED_TERMS.length;
  const nicknameOk = /^[A-Za-z0-9가-힣]{2,8}$/.test(nickname);
  const emailDomain = domainChoice === '직접 입력' ? domainCustom : domainChoice;
  const email = emailLocal && emailDomain ? `${emailLocal}@${emailDomain}` : '';
  const petNameOk = Boolean(petName.trim()) && !/[^\w가-힣\s]/.test(petName);
  const petKindOk = Boolean(species) && Boolean(breed) && breed !== '직접 입력';
  const petAgeOk = (birthdayUnknown || Boolean(birthday)) && (ageUnknown || Boolean(age.trim()));
  const stepIndex = Math.max(steps.indexOf(step), 0);
  const inputCount = steps.length - 1;

  function back() {
    if (stepIndex <= 0) {
      router.push('/');
      return;
    }
    setStep(steps[stepIndex - 1]);
  }

  function goNext() {
    setStep(steps[stepIndex + 1]);
  }

  async function finish(skipPet: boolean) {
    if (social) {
      setFormError('소셜 계정은 아직 비밀번호 없이 가입할 수 없어요.');
      setStep('loginId');
      return;
    }
    setSubmitting(true);
    setFormError('');
    const result = await registerCaregiver({
      loginId: loginId.trim(),
      password,
      email,
      name: name.trim(),
      phoneNumber: phone.trim(),
      nickname: nickname.trim(),
      address: [zip, address, detail].filter(Boolean).join(' ').slice(0, 255),
    });
    setSubmitting(false);
    if (!result.ok) {
      if (result.message.includes('아이디') || result.message.includes('LOGIN_ID')) {
        setLoginIdError('이미 사용 중인 아이디예요. 다른 아이디를 입력해주세요.');
        setStep('loginId');
        return;
      }
      setFormError(result.message);
      return;
    }
    if (skipPet) {
      setPetName('');
    }
    setStep('done');
  }

  const ready: Record<Step, boolean> = {
    terms: allRequired,
    loginId: loginId.trim().length >= 4 && !loginIdError,
    password: passwordReady,
    name: Boolean(name.trim()),
    nickname: nicknameOk,
    phone: Boolean(phone.trim()),
    email: email.includes('@'),
    zip: Boolean(zip.trim()),
    street: Boolean(address.trim()),
    detail: true,
    privacy: true,
    petName: petNameOk,
    petKind: petKindOk,
    petGender: Boolean(petGender),
    petBody: Boolean(neutered) && Boolean(weight.trim()),
    petAge: petAgeOk,
    done: true,
  };

  const advanceRef = useRef(goNext);
  useEffect(() => {
    advanceRef.current = () => {
      if (step === 'petAge') {
        void finish(false);
        return;
      }
      goNext();
    };
  });

  const draftKey = [
    allRequired,
    loginId,
    password,
    name,
    nickname,
    phone,
    emailLocal,
    domainChoice,
    domainCustom,
    zip,
    address,
    petName,
    species,
    breed,
    petGender,
    neutered,
    weight,
    birthday,
    birthdayUnknown,
    age,
    ageUnknown,
  ].join('\n');

  const stepReady = ready[step];

  useEffect(() => {
    if (step === 'done' || step === 'detail' || step === 'privacy') {
      return;
    }
    if (!stepReady || submitting || openTerm || postcodeOpen || formError) {
      return;
    }
    const timer = window.setTimeout(() => advanceRef.current(), AUTO_NEXT_DELAY_MS);
    return () => window.clearTimeout(timer);
  }, [step, stepReady, submitting, openTerm, postcodeOpen, formError, draftKey]);

  const petStep =
    step === 'petName' ||
    step === 'petKind' ||
    step === 'petGender' ||
    step === 'petBody' ||
    step === 'petAge';
  const activeTerm = TERMS.find((term) => term.id === openTerm) ?? null;

  function agreeOpenTerm() {
    if (!activeTerm) {
      return;
    }
    if (activeTerm.required) {
      const index = REQUIRED_TERMS.findIndex((term) => term.id === activeTerm.id);
      setRequired((current) => current.map((value, item) => (item === index ? true : value)));
    } else {
      setOptional(true);
    }
    setOpenTerm(null);
  }

  return (
    <div className="relative flex h-full min-h-0 flex-col bg-[#faf6f2] text-[#4e3b3d]">
      <AuthHeader
        title={step === 'done' ? '가입 완료' : '회원가입'}
        onBack={step === 'done' ? undefined : back}
      />
      {step === 'done' ? null : (
        <div className="z-20 shrink-0 bg-[#faf6f2] px-6 pt-3 pb-3">
          <StepProgress
            label={STEP_LABEL[step]}
            current={stepIndex + 1}
            total={inputCount}
            continuous
          />
        </div>
      )}
      <div key={step} className="min-h-0 flex-1 overflow-y-auto px-6 py-4">
        {step === 'terms' ? (
          <div className="flex flex-col gap-4">
            <Appear order={0}>
              <h1 className="text-[26px] leading-9 font-bold">
                반가워요!
                <br />
                약속부터 해요
              </h1>
            </Appear>
            <Appear order={1}>
              <div className="rounded-2xl bg-white px-3 py-1">
                <CheckBox
                  bold
                  checked={allRequired && optional}
                  label="전체 동의"
                  onChange={() => {
                    const next = !(allRequired && optional);
                    setRequired(REQUIRED_TERMS.map(() => next));
                    setOptional(next);
                  }}
                />
                <p className="pb-3 pl-[34px] text-xs text-[#8d7266]">
                  필수 {agreedCount}/6 · 선택 {optional ? 1 : 0}/1
                </p>
              </div>
            </Appear>
            <Appear order={2}>
              <section className="overflow-hidden rounded-2xl bg-white">
                <div className="flex items-center px-4 pt-4 pb-1 text-sm">
                  <p className="flex-1 font-medium">필수</p>
                  <p className="text-xs text-[#8d7266]">{agreedCount} / 6</p>
                </div>
                {REQUIRED_TERMS.map((term, index) => (
                  <div key={term.id} className="flex items-center gap-1 px-3">
                    <CheckBox
                      checked={required[index]}
                      label={term.title}
                      onChange={() =>
                        setRequired((current) =>
                          current.map((value, item) => (item === index ? !value : value)),
                        )
                      }
                    />
                    <button
                      type="button"
                      aria-label={`${term.title} 보기`}
                      className="h-11 shrink-0 px-1 text-xs font-medium text-[#8d7266]"
                      onClick={() => setOpenTerm(term.id)}
                    >
                      보기
                    </button>
                  </div>
                ))}
              </section>
            </Appear>
            <Appear order={3}>
              <section className="overflow-hidden rounded-2xl bg-white">
                <p className="px-4 pt-4 text-sm font-medium">선택</p>
                <div className="flex items-center gap-1 px-3 pb-1">
                  <CheckBox
                    checked={optional}
                    label={OPTIONAL_TERM.title}
                    onChange={() => setOptional((value) => !value)}
                  />
                  <button
                    type="button"
                    aria-label={`${OPTIONAL_TERM.title} 보기`}
                    className="h-11 shrink-0 px-1 text-xs font-medium text-[#8d7266]"
                    onClick={() => setOpenTerm(OPTIONAL_TERM.id)}
                  >
                    보기
                  </button>
                </div>
              </section>
            </Appear>
          </div>
        ) : null}

        {step === 'loginId' ? (
          <div className="flex flex-col gap-5">
            <Appear order={0}>
              <h1 className="text-[26px] leading-9 font-bold">아이디</h1>
            </Appear>
            <Appear order={1}>
              <TextField
                value={loginId}
                placeholder="아이디"
                onChange={(event) => {
                  setLoginId(event.target.value);
                  setLoginIdError('');
                }}
              />
              {loginIdError ? <p className="mt-2 text-sm text-[#c4513a]">{loginIdError}</p> : null}
            </Appear>
          </div>
        ) : null}

        {step === 'password' ? (
          <div className="flex flex-col gap-5">
            <Appear order={0}>
              <h1 className="text-[26px] leading-9 font-bold">새 비밀번호</h1>
            </Appear>
            <Appear order={1}>
              <span
                className={`flex min-h-14 items-center rounded-xl border bg-white pr-1.5 pl-3.5 ${
                  !passwordState.started
                    ? 'border-[#e6d8d2]'
                    : passwordReady
                      ? 'border-[#4e3b3d]'
                      : 'border-[#c4513a]'
                }`}
              >
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  placeholder="비밀번호"
                  aria-describedby="password-rules"
                  onChange={(event) => setPassword(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-[#8d7266]"
                />
                <button
                  type="button"
                  aria-label="비밀번호 표시"
                  className="flex size-11 items-center justify-center"
                  onClick={() => setShowPassword((value) => !value)}
                >
                  <AuthIcon name="eye-off" width={24} height={24} alt="" />
                </button>
              </span>
            </Appear>
            <Appear order={2}>
              <div
                id="password-rules"
                className="flex flex-col gap-1.5 rounded-xl bg-[#f7e7db] p-4 text-xs leading-[18px]"
              >
                <p className="text-[#4e3b3d]">
                  {passwordReady ? '기준을 모두 충족했어요' : '입력 기준'}
                </p>
                <PasswordRule met={passwordState.combination} started={passwordState.started}>
                  3가지 조합 8자리 이상, 또는 2가지 조합 10자리 이상
                </PasswordRule>
                <PasswordRule met={passwordState.allowed} started={passwordState.started}>
                  허용 특수문자 ! @ # $ % ^ & *
                </PasswordRule>
                <PasswordRule met={passwordState.noSpace} started={passwordState.started}>
                  공백 없음
                </PasswordRule>
                <PasswordRule met={passwordState.noRun} started={passwordState.started}>
                  3자 이상 연속·중복 없음
                </PasswordRule>
              </div>
            </Appear>
          </div>
        ) : null}

        {step === 'name' ? (
          <div className="flex flex-col gap-5">
            <Appear order={0}>
              <h1 className="text-[26px] leading-9 font-bold">성명</h1>
            </Appear>
            <Appear order={1}>
              <TextField
                value={name}
                placeholder="성명"
                onChange={(event) => setName(event.target.value)}
              />
            </Appear>
          </div>
        ) : null}

        {step === 'nickname' ? (
          <div className="flex flex-col gap-5">
            <Appear order={0}>
              <h1 className="text-[26px] leading-9 font-bold">닉네임</h1>
            </Appear>
            <Appear order={1}>
              <TextField
                value={nickname}
                placeholder="닉네임"
                onChange={(event) => setNickname(event.target.value)}
              />
              {nickname && !nicknameOk ? (
                <p className="mt-2 text-sm text-[#c4513a]">
                  2~8글자, 영문·숫자·한글만 사용할 수 있어요.
                </p>
              ) : null}
            </Appear>
          </div>
        ) : null}

        {step === 'phone' ? (
          <div className="flex flex-col gap-5">
            <Appear order={0}>
              <h1 className="text-[26px] leading-9 font-bold">연락처</h1>
            </Appear>
            <Appear order={1}>
              <TextField
                value={phone}
                placeholder="연락처"
                inputMode="tel"
                onChange={(event) => setPhone(event.target.value)}
              />
            </Appear>
          </div>
        ) : null}

        {step === 'email' ? (
          <div className="flex flex-col gap-5">
            <Appear order={0}>
              <h1 className="text-[26px] leading-9 font-bold">이메일</h1>
            </Appear>
            <Appear order={1}>
              <div className="flex h-14 items-center overflow-hidden rounded-xl border border-[#e6d8d2] bg-white">
                <input
                  value={emailLocal}
                  placeholder="이메일"
                  aria-label="이메일 아이디"
                  onChange={(event) => setEmailLocal(event.target.value)}
                  className="min-w-0 flex-1 bg-transparent px-3.5 text-base outline-none placeholder:text-[#8d7266]"
                />
                <span className="text-sm text-[#8d7266]">@</span>
                {domainChoice === '직접 입력' ? (
                  <>
                    <input
                      value={domainCustom}
                      placeholder="example.com"
                      aria-label="이메일 도메인"
                      onChange={(event) => setDomainCustom(event.target.value)}
                      className="min-w-0 flex-1 bg-transparent px-3 text-base outline-none placeholder:text-[#8d7266]"
                    />
                    <button
                      type="button"
                      aria-label="도메인 목록"
                      onClick={() => setDomainChoice('')}
                      className="mr-1 flex size-11 shrink-0 items-center justify-center"
                    >
                      <AuthIcon name="chevron-down" width={24} height={24} alt="" />
                    </button>
                  </>
                ) : (
                  <Select value={domainChoice || undefined} onValueChange={setDomainChoice}>
                    <SelectTrigger bare aria-label="이메일 도메인" className="w-[46%]">
                      <SelectValue placeholder="도메인" />
                    </SelectTrigger>
                    <SelectContent>
                      {DOMAINS.map((item) => (
                        <SelectItem key={item} value={item}>
                          {item}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )}
              </div>
            </Appear>
          </div>
        ) : null}

        {step === 'zip' ? (
          <div className="flex flex-col gap-5">
            <Appear order={0}>
              <h1 className="text-[26px] leading-9 font-bold">우편번호</h1>
            </Appear>
            <Appear order={1}>
              <div className="flex gap-2.5">
                <TextField
                  id="zip-code"
                  value={zip}
                  placeholder="우편번호"
                  readOnly
                  onClick={() => setPostcodeOpen(true)}
                />
                <button
                  type="button"
                  onClick={() => setPostcodeOpen(true)}
                  className="h-14 w-[110px] rounded-xl border border-[#e6d8d2] bg-white text-[15px] font-bold"
                >
                  주소찾기
                </button>
              </div>
            </Appear>
          </div>
        ) : null}

        {step === 'street' ? (
          <div className="flex flex-col gap-5">
            <Appear order={0}>
              <h1 className="text-[26px] leading-9 font-bold">주소</h1>
            </Appear>
            <Appear order={1}>
              <TextField
                value={address}
                placeholder="주소"
                onChange={(event) => setAddress(event.target.value)}
              />
            </Appear>
          </div>
        ) : null}

        {step === 'detail' ? (
          <div className="flex flex-col gap-5">
            <Appear order={0}>
              <h1 className="text-[26px] leading-9 font-bold">상세주소</h1>
            </Appear>
            <Appear order={1}>
              <TextField
                value={detail}
                placeholder="상세주소"
                onChange={(event) => setDetail(event.target.value)}
              />
            </Appear>
          </div>
        ) : null}

        {step === 'privacy' ? (
          <div className="flex flex-col gap-5">
            <Appear order={0}>
              <h1 className="text-[26px] leading-9 font-bold">프로필 공개</h1>
            </Appear>
            <Appear order={1}>
              <button
                type="button"
                aria-pressed={profilePublic}
                onClick={() => setProfilePublic((value) => !value)}
                className="flex w-full items-center justify-between rounded-xl bg-[#f7e7db] p-4 text-left"
              >
                <span className="text-sm font-medium">{profilePublic ? '공개' : '비공개'}</span>
                {profilePublic ? (
                  <AuthIcon name="toggle-on" width={40} height={24} alt="" />
                ) : (
                  <span className="block h-6 w-10 rounded-full bg-[#e6d8d2]" />
                )}
              </button>
            </Appear>
          </div>
        ) : null}

        {step === 'petName' ? (
          <div className="flex flex-col gap-5">
            <Appear order={0}>
              <h1 className="text-[26px] leading-9 font-bold">반려동물 이름</h1>
            </Appear>
            <Appear order={1}>
              <label className="flex w-fit items-center gap-4">
                <span className="relative flex size-20 items-center justify-center rounded-full bg-white">
                  {photo ? (
                    <img src={photo} alt="" className="size-20 rounded-full object-cover" />
                  ) : (
                    <AuthIcon name="camera" width={24} height={24} alt="" />
                  )}
                  <span className="absolute right-0 bottom-0 flex size-6 items-center justify-center rounded-xl bg-[#4e3b3d]">
                    <AuthIcon name="plus" width={16} height={16} alt="" />
                  </span>
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="sr-only"
                  onChange={(event) => {
                    const file = event.target.files?.[0];
                    if (!file) {
                      return;
                    }
                    const reader = new FileReader();
                    reader.onload = () => setPhoto(String(reader.result ?? ''));
                    reader.readAsDataURL(file);
                  }}
                />
              </label>
            </Appear>
            <Appear order={2}>
              <TextField
                value={petName}
                placeholder="이름"
                onChange={(event) => setPetName(event.target.value)}
              />
              {petName && !petNameOk ? (
                <p className="mt-2 text-sm text-[#c4513a]">특수기호는 사용할 수 없어요.</p>
              ) : null}
            </Appear>
          </div>
        ) : null}

        {step === 'petKind' ? (
          <div className="flex flex-col gap-5">
            <Appear order={0}>
              <h1 className="text-[26px] leading-9 font-bold">종류</h1>
            </Appear>
            <Appear order={1}>
              <ChoiceRow value={species} options={SPECIES} onChange={setSpecies} />
            </Appear>
            <Appear order={2}>
              <label className="flex flex-col gap-2">
                <FieldLabel>품종</FieldLabel>
                <Select value={breed || undefined} onValueChange={setBreed}>
                  <SelectTrigger aria-label="품종">
                    <SelectValue placeholder="선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {BREEDS.map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
            </Appear>
          </div>
        ) : null}

        {step === 'petGender' ? (
          <div className="flex flex-col gap-5">
            <Appear order={0}>
              <h1 className="text-[26px] leading-9 font-bold">성별</h1>
            </Appear>
            <Appear order={1}>
              <ChoiceRow value={petGender} options={PET_GENDERS} onChange={setPetGender} />
            </Appear>
          </div>
        ) : null}

        {step === 'petBody' ? (
          <div className="flex flex-col gap-5">
            <Appear order={0}>
              <h1 className="text-[26px] leading-9 font-bold">건강</h1>
            </Appear>
            <Appear order={1}>
              <label className="flex flex-col gap-2">
                <FieldLabel>중성화</FieldLabel>
                <Select value={neutered || undefined} onValueChange={setNeutered}>
                  <SelectTrigger aria-label="중성화">
                    <SelectValue placeholder="선택" />
                  </SelectTrigger>
                  <SelectContent>
                    {['진행', '미진행', '모름'].map((item) => (
                      <SelectItem key={item} value={item}>
                        {item}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </label>
            </Appear>
            <Appear order={2}>
              <TextField
                label="몸무게"
                value={weight}
                placeholder="kg"
                onChange={(event) => setWeight(event.target.value)}
              />
            </Appear>
          </div>
        ) : null}

        {step === 'petAge' ? (
          <div className="flex flex-col gap-5">
            <Appear order={0}>
              <h1 className="text-[26px] leading-9 font-bold">나이</h1>
            </Appear>
            <Appear order={1}>
              <TextField
                label="생년월일"
                value={birthday}
                placeholder="YYYY-MM-DD"
                disabled={birthdayUnknown}
                onChange={(event) => setBirthday(event.target.value)}
              />
              <div className="mt-1">
                <CheckBox
                  checked={birthdayUnknown}
                  label="생일 모름"
                  onChange={() => setBirthdayUnknown((value) => !value)}
                />
              </div>
            </Appear>
            <Appear order={2}>
              <TextField
                label="나이"
                value={age}
                placeholder="세"
                disabled={ageUnknown}
                onChange={(event) => setAge(event.target.value)}
              />
              <div className="mt-1">
                <CheckBox
                  checked={ageUnknown}
                  label="나이 모름"
                  onChange={() => setAgeUnknown((value) => !value)}
                />
              </div>
            </Appear>
            <Appear order={3}>
              <CheckBox
                checked={primaryPet}
                label="대표 반려동물"
                onChange={() => setPrimaryPet((value) => !value)}
              />
            </Appear>
          </div>
        ) : null}

        {step === 'done' ? (
          <div className="flex h-full flex-col items-center justify-center gap-4 text-center">
            <Appear order={0}>
              <span className="mx-auto flex size-20 items-center justify-center rounded-full bg-[#f7e7db]">
                <AuthIcon name="circle-check" width={56} height={56} alt="" />
              </span>
            </Appear>
            <Appear order={1}>
              <h1 className="text-[26px] leading-9 font-bold">
                ㅅㄷㅌ과 함께할
                <br />
                준비가 끝났어요!
              </h1>
            </Appear>
          </div>
        ) : null}
        {formError ? <p className="mt-4 text-sm text-[#c4513a]">{formError}</p> : null}
      </div>
      {postcodeOpen ? (
        <PostcodeModal
          onClose={() => setPostcodeOpen(false)}
          onSelect={({ zip: nextZip, address: nextAddress }) => {
            setZip(nextZip);
            setAddress(nextAddress);
            setPostcodeOpen(false);
          }}
        />
      ) : null}
      {activeTerm ? (
        <div className="absolute inset-0 z-30 flex flex-col justify-end bg-[#4e3b3d]/35">
          <button
            type="button"
            aria-label="약관 닫기"
            className="min-h-0 flex-1"
            onClick={() => setOpenTerm(null)}
          />
          <div className="signup-sheet max-h-[78%] overflow-y-auto rounded-t-3xl bg-[#faf6f2] px-6 pt-4 pb-6">
            <div className="mx-auto mb-4 h-1 w-9 rounded-full bg-[#e6d8d2]" />
            <p className="text-xs font-medium text-[#8d7266]">
              {activeTerm.required ? '필수' : '선택'}
            </p>
            <h2 className="mt-1 text-xl leading-8 font-bold">{activeTerm.title}</h2>
            <p className="mt-4 text-sm leading-6">{activeTerm.body}</p>
            <div className="mt-6">
              <PrimaryButton enabled onClick={agreeOpenTerm}>
                동의
              </PrimaryButton>
              <button
                type="button"
                onClick={() => setOpenTerm(null)}
                className="mt-1 h-11 w-full text-sm font-bold text-[#8d7266]"
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      ) : null}
      <div className="shrink-0 bg-[#faf6f2] px-6 py-4">
        {step === 'done' ? (
          <div className="flex flex-col gap-2">
            <PrimaryButton enabled onClick={() => router.push('/login')}>
              로그인하고 시작하기
            </PrimaryButton>
            <button
              type="button"
              onClick={() => router.push('/')}
              className="flex h-[58px] w-full items-center justify-center rounded-xl border border-[#e6d8d2] text-[15px] font-bold"
            >
              홈으로
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-2">
            <PrimaryButton
              enabled={ready[step] && !submitting}
              onClick={() => {
                if (step === 'petAge') {
                  void finish(false);
                  return;
                }
                goNext();
              }}
            >
              {step === 'petAge' ? '등록하고 시작' : step === 'terms' ? '동의하고 진행' : '다음'}
            </PrimaryButton>
            {petStep ? (
              <button
                type="button"
                onClick={() => void finish(true)}
                className="h-11 text-[15px] font-bold"
              >
                나중에 등록
              </button>
            ) : null}
          </div>
        )}
      </div>
    </div>
  );
}
