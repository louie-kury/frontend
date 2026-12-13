import 'server-only';

import { createHash, randomBytes } from 'node:crypto';
import { createClient } from 'redis';
import { z } from 'zod';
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

let client: ReturnType<typeof createClient> | undefined;
let connecting: Promise<unknown> | undefined;

async function redis() {
  const host = process.env.REDIS_HOST?.trim();
  const port = Number(process.env.REDIS_PORT ?? '6379');
  if (!host || !Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('AUTH_SESSION_CONFIGURATION_REQUIRED');
  }
  if (!client) {
    client = createClient({
      password: process.env.REDIS_PASSWORD || undefined,
      disableOfflineQueue: true,
      socket: { host, port, connectTimeout: 3000, reconnectStrategy: false },
    });
    client.on('error', () => console.error('AUTH_SESSION_STORE_UNAVAILABLE'));
  }
  if (!client.isOpen && !connecting) {
    connecting = client.connect().finally(() => {
      connecting = undefined;
    });
  }
  if (connecting) await connecting;
  if (!client.isReady) throw new Error('AUTH_SESSION_STORE_UNAVAILABLE');
  return client.withCommandOptions({ timeout: 3000, rejectInFlight: true });
}

function key(id: unknown) {
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{43}$/.test(id)) return null;
  return `louie:bff:session:${createHash('sha256').update(id).digest('hex')}`;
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
  if (session.expiresAt <= Math.floor(Date.now() / 1000)) throw new Error('AUTH_SESSION_EXPIRED');
  const id = randomBytes(32).toString('base64url');
  const stored = await (
    await redis()
  ).set(key(id)!, JSON.stringify(session), { EXAT: session.expiresAt, NX: true });
  if (stored !== 'OK') throw new Error('AUTH_SESSION_CREATE_FAILED');
  return id;
}

export async function readServerSession(id: unknown): Promise<ServerSession | null> {
  const sessionKey = key(id);
  if (!sessionKey) return null;
  const raw = await (await redis()).get(sessionKey);
  if (!raw) return null;
  try {
    const parsed = sessionSchema.safeParse(JSON.parse(raw));
    return parsed.success && parsed.data.expiresAt > Math.floor(Date.now() / 1000)
      ? parsed.data
      : null;
  } catch {
    return null;
  }
}

export async function deleteServerSession(id: unknown) {
  const sessionKey = key(id);
  if (sessionKey) await (await redis()).del(sessionKey);
}
