This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## 로그인 및 서버 세션

일반·카카오·구글 로그인은 NextAuth를 유지하며, Next.js 서버가 Auth에서 받은
Access/Refresh Token을 Gateway 경유 Auth BFF 세션 API(Auth #92)에 HTTPS로 보관합니다. 브라우저에는 NextAuth의 암호화된
HttpOnly 세션 쿠키만 발급합니다. 쿠키에는 서버 세션 조회용 난수 ID와 만료 정보만
들어가며 `/api/auth/session`과 화면에는 토큰·서버 세션 ID를 반환하지 않습니다.

1. `.env.example`의 `NEXTAUTH_SECRET`, `NEXTAUTH_URL`, `NEXT_PUBLIC_API_URL`,
   `GATEWAY_BFF_INTERNAL_KEY`, `AUTH_JWKS_URL`, `AUTH_LOGIN_JWT_ISSUER`, `AUTH_LOGIN_JWT_AUDIENCE`를 서버에 설정합니다.
   JWKS는 Auth 내부 주소이며 Gateway에 공개 라우트가 있다고 가정하지 않습니다.
   issuer·audience는 Auth 배포 설정과 정확히 같아야 합니다.
2. 세션 생성·조회·삭제는 Next.js 서버에서만 `POST /auth-service/api/auth/bff-sessions`,
   `/bff-sessions/read`, `/bff-sessions/delete`를 `X-BFF-Internal-Key`와 함께 호출합니다.
   세션 ID는 Auth가 발급하는 43자 Base64URL 난수입니다. `no-store`, 5초 시간 제한을 적용하며
   자동 재시도하지 않습니다. 조회 404만 세션 없음으로 보고 401·403·503·시간 초과·잘못된 응답은
   오류로 처리합니다. Redis 주소·자격 증명과 Auth 내부 키는 프런트에 배포하지 않습니다.
3. 카카오·구글 앱의 클라이언트 ID/비밀값을 서버 환경변수에 설정합니다. 콜백은 각각
   `${NEXTAUTH_URL}/api/auth/callback/kakao`, `${NEXTAUTH_URL}/api/auth/callback/google`입니다.
   카카오는 이메일 동의 항목, Auth는 각 공급자의 앱 검증 설정이 필요합니다.
4. Gateway의 `POST /auth-service/api/auth/social/login` 비로그인 허용 배포(gateway #68)와
   Auth의 로그인·JWKS·계정 조회 API 활성화를 확인합니다. 공급자 토큰은 서버에서만
   전달하며 이메일은 공급자 프로필 요청값 대신 Auth의 계정 조회 결과를 사용합니다.
5. 일반 로그인은 기존 `GATEWAY_BFF_INTERNAL_KEY`와 `x-real-ip` 전달 경로를 사용합니다.
   운영 ingress는 외부 IP 헤더를 제거하고 실제 IP 하나로 덮어써야 하며 Next.js와
   Gateway의 직접 외부 접근을 제한해야 합니다. 이 신뢰 경로는 코드만으로 보장되지 않습니다.

세션 수명은 검증된 Auth JWT의 `exp`를 따르며 조회로 연장하지 않습니다.
Refresh Token 자동 갱신·기존 이메일 계정 자동 연결은 추가하지 않습니다.
세션 API/JWKS 장애에서는 로그인을 거부하며 기존 BFF 세션을 삭제하지 않습니다.
로그아웃은 NextAuth의 CSRF 보호 흐름으로 BFF 세션을 삭제합니다.
Auth 서버의 로그아웃/토큰 폐기 API 호출은 이 변경에 포함하지 않습니다.
`/api/auth/retire`는 같은 출처의 POST만 허용하며 BFF 세션과 쿠키를 정리합니다.

기존 토큰 포함 쿠키는 이관하지 않으므로 배포 후 재로그인이 필요합니다.
사용되지 않던 자체 토큰 발급 경로 `POST /api/auth/login`은 `410`을 반환합니다.
일반 로그인은 NextAuth credentials 흐름을 사용합니다. 서버 세션 구축으로 #6 전체의
배포·원본 IP·Auth 로그아웃 정책까지 완료됐다고 간주하지 않습니다.

검증 명령:

```bash
node --experimental-test-module-mocks --import ./tests/register.mjs --test tests/*.test.ts
npm run format:check
npm run lint
npm run typecheck
npm run build
```

실제 환경에서는 두 공급자의 신규/재로그인, 원래 화면 복귀, 보호 API 호출,
이메일 미동의·중복·공급자 실패·서비스 장애를 확인합니다. 개발자 도구에서 세션 응답,
HTML/RSC 응답과 브라우저 저장소에 Auth/공급자 토큰이 없는지도 확인합니다.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
