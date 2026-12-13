export type CredentialLoginInput = {
  email: string;
  password: string;
};

export type AuthAccount = {
  id: string;
  email: string;
  name: string;
  profileImageUrl: string;
  accessToken: string;
  refreshToken: string;
  expiresIn: number;
  expiresAt: number;
};

export type AuthLoginResult = { ok: true; user: AuthAccount } | { ok: false; message: string };
