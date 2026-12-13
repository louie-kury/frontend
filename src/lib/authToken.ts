import 'server-only';

import { createRemoteJWKSet, jwtVerify } from 'jose';
import { z } from 'zod';

let keys: ReturnType<typeof createRemoteJWKSet> | undefined;
let keysUrl: string | undefined;

export async function verifyAuthToken(token: string) {
  const { AUTH_JWKS_URL, AUTH_LOGIN_JWT_ISSUER, AUTH_LOGIN_JWT_AUDIENCE } = process.env;
  if (!AUTH_JWKS_URL || !AUTH_LOGIN_JWT_ISSUER || !AUTH_LOGIN_JWT_AUDIENCE) {
    throw new Error('AUTH_TOKEN_CONFIGURATION_REQUIRED');
  }
  if (!keys || keysUrl !== AUTH_JWKS_URL) {
    keys = createRemoteJWKSet(new URL(AUTH_JWKS_URL), { timeoutDuration: 5000 });
    keysUrl = AUTH_JWKS_URL;
  }
  const { payload } = await jwtVerify(token, keys, {
    algorithms: ['RS256'],
    issuer: AUTH_LOGIN_JWT_ISSUER,
    audience: AUTH_LOGIN_JWT_AUDIENCE,
    requiredClaims: ['sub', 'iat', 'exp'],
  });
  const claims = z
    .object({ sub: z.uuid(), iat: z.number().int(), exp: z.number().int().positive() })
    .parse(payload);
  if (claims.iat > Math.floor(Date.now() / 1000) || claims.exp <= claims.iat) {
    throw new Error('AUTH_TOKEN_INVALID_TIME');
  }
  return claims;
}
