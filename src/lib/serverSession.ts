import 'server-only';

import { randomBytes } from 'node:crypto';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { cache } from 'react';
import { z } from 'zod';
import { matchApiUrl } from '@/config/apiuri';
import type { AuthAccount } from '@/domains/auth/domain/model';

const sessionSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  expiresAt: z.number().int().positive(),
  user: z.object({
    id: z.uuid(),
    email: z.string(),
    name: z.string(),
    profileImageUrl: z.string(),
  }),
});
export type ServerSession = z.infer<typeof sessionSchema>;

const sessionIdSchema = z.string().regex(/^[A-Za-z0-9_-]{43}$/);
const createdSchema = z.object({
  data: z.object({ sessionId: sessionIdSchema, expiresAt: z.number().int().positive() }),
});
const readSchema = z.object({ data: sessionSchema });

const now = () => Math.floor(Date.now() / 1000);

// 개발 Gateway는 BFF 키가 없으면 세션 API를 거절한다. 이 프로세스에만 토큰을 두고 쿠키에는 ID만 남긴다.
function storesSessionsInProcess() {
  return process.env.NODE_ENV === 'development' && !process.env.GATEWAY_BFF_INTERNAL_KEY;
}

function localSessions() {
  const holder = globalThis as typeof globalThis & {
    __devAuthSessions?: Map<string, ServerSession>;
  };
  holder.__devAuthSessions ??= new Map();
  return holder.__devAuthSessions;
}

// 개발 서버는 파일 저장 없이 재시작되면 쿠키만 남고 로그인 상태가 풀린다.
function persistsDevSessions() {
  return storesSessionsInProcess() && !process.execArgv.some((arg) => arg.includes('--test'));
}

function devSessionFile() {
  return join(process.cwd(), '.next', 'dev-auth-sessions.json');
}

function readPersistedSessions() {
  if (!persistsDevSessions()) return null;
  try {
    const parsed = z
      .record(sessionIdSchema, sessionSchema)
      .safeParse(JSON.parse(readFileSync(devSessionFile(), 'utf8')));
    if (!parsed.success) return new Map<string, ServerSession>();
    const sessions = new Map<string, ServerSession>();
    for (const [id, session] of Object.entries(parsed.data)) {
      if (session.expiresAt > now()) sessions.set(id, session);
    }
    return sessions;
  } catch {
    return null;
  }
}

function writePersistedSessions(sessions: Map<string, ServerSession>) {
  if (!persistsDevSessions()) return;
  const file = devSessionFile();
  const body: Record<string, ServerSession> = {};
  for (const [id, session] of sessions) {
    if (session.expiresAt > now()) body[id] = session;
  }
  try {
    mkdirSync(join(process.cwd(), '.next'), { recursive: true });
    writeFileSync(file, JSON.stringify(body));
  } catch {
    // 디스크 저장이 실패해도 이 프로세스의 로그인은 유지한다.
  }
}

function readLocalSession(sessionId: string) {
  const memory = localSessions();
  const persisted = readPersistedSessions();
  if (persisted) {
    const session = persisted.get(sessionId);
    if (!session) {
      memory.delete(sessionId);
      return null;
    }
    memory.set(sessionId, session);
    return session;
  }
  const session = memory.get(sessionId);
  return session && session.expiresAt > now() ? session : null;
}

function storeLocalSession(sessionId: string, session: ServerSession) {
  const persisted = readPersistedSessions() ?? localSessions();
  persisted.set(sessionId, session);
  localSessions().set(sessionId, session);
  writePersistedSessions(persisted);
}

function removeLocalSession(sessionId: string) {
  const persisted = readPersistedSessions() ?? localSessions();
  persisted.delete(sessionId);
  localSessions().delete(sessionId);
  writePersistedSessions(persisted);
}

// Auth BFF 세션 API(#92)를 Gateway 경유로 호출한다. 자동 재시도 없음.
async function post(path: string, body: unknown) {
  const baseUrl = process.env.NEXT_PUBLIC_API_URL?.trim().replace(/\/+$/, '');
  const key = process.env.GATEWAY_BFF_INTERNAL_KEY;
  if (!baseUrl || !key) throw new Error('AUTH_SESSION_CONFIGURATION_REQUIRED');
  try {
    return await fetch(`${baseUrl}${path}`, {
      method: 'POST',
      headers: {
        Accept: 'application/json',
        'Content-Type': 'application/json',
        'X-BFF-Internal-Key': key,
      },
      body: JSON.stringify(body),
      cache: 'no-store',
      signal: AbortSignal.timeout(5000),
    });
  } catch {
    throw new Error('AUTH_SESSION_STORE_UNAVAILABLE');
  }
}

async function parse<T>(response: Response, schema: z.ZodType<T>) {
  const parsed = schema.safeParse(await response.json().catch(() => null));
  if (!parsed.success) throw new Error('AUTH_SESSION_INVALID_RESPONSE');
  return parsed.data;
}

function rejected(response: Response): never {
  throw new Error(`AUTH_SESSION_STORE_FAILED_${response.status}`);
}

export async function createServerSession(account: AuthAccount) {
  const session = sessionSchema.parse({
    accessToken: account.accessToken,
    refreshToken: account.refreshToken,
    expiresAt: account.expiresAt,
    user: {
      id: account.id,
      email: account.email,
      name: account.name,
      profileImageUrl: account.profileImageUrl,
    },
  });
  if (session.expiresAt <= now()) throw new Error('AUTH_SESSION_EXPIRED');
  if (storesSessionsInProcess()) {
    const sessionId = randomBytes(32).toString('base64url');
    storeLocalSession(sessionId, session);
    return sessionId;
  }
  const response = await post(matchApiUrl.auth.bffSessions, {
    accessToken: session.accessToken,
    refreshToken: session.refreshToken,
    user: session.user,
  });
  if (response.status !== 201) rejected(response);
  const { data } = await parse(response, createdSchema);
  // Auth는 JWT exp로 만료를 정한다. 다르면 NextAuth 쿠키 만료와 어긋난다.
  if (data.expiresAt !== session.expiresAt) throw new Error('AUTH_SESSION_INVALID_RESPONSE');
  return data.sessionId;
}

// 같은 요청 안의 중복 조회만 합친다. 요청 간 공유 캐시는 없다.
export const readServerSession = cache(async (id: unknown): Promise<ServerSession | null> => {
  const sessionId = sessionIdSchema.safeParse(id);
  if (!sessionId.success) return null;
  if (storesSessionsInProcess()) return readLocalSession(sessionId.data);
  const response = await post(matchApiUrl.auth.bffSessionRead, { sessionId: sessionId.data });
  if (response.status === 404) return null;
  if (response.status !== 200) rejected(response);
  const { data } = await parse(response, readSchema);
  return data.expiresAt > now() ? data : null;
});

export function rememberProfileImage(accountId: string, profileImageUrl: string) {
  if (!storesSessionsInProcess() || !profileImageUrl) return;
  const sessions = readPersistedSessions() ?? localSessions();
  for (const [id, session] of sessions) {
    if (session.user.id !== accountId) continue;
    const next = { ...session, user: { ...session.user, profileImageUrl } };
    sessions.set(id, next);
    localSessions().set(id, next);
  }
  writePersistedSessions(sessions);
}

export async function deleteServerSession(id: unknown) {
  const sessionId = sessionIdSchema.safeParse(id);
  if (!sessionId.success) return;
  if (storesSessionsInProcess()) {
    removeLocalSession(sessionId.data);
    return;
  }
  const response = await post(matchApiUrl.auth.bffSessionDelete, { sessionId: sessionId.data });
  if (response.status !== 204) rejected(response);
}
