import type {
  AuthLoginResult,
  CredentialLoginInput,
  LinkedSocialAccount,
  SocialLinkInput,
} from '@/domains/auth/domain/model';

export type AuthPort = {
  login(input: CredentialLoginInput): Promise<AuthLoginResult>;
  linkSocialAccount(input: SocialLinkInput): Promise<LinkedSocialAccount>;
};
