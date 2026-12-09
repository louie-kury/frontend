export const matchApiUrl = {
  auth: {
    login: '/auth-service/api/auth/login',
    signup: '/auth-service/api/auth/signup/caregiver',
    loginIdCheck: '/auth-service/api/auth/signup/login-id/check',
    emailCode: '/auth-service/api/auth/signup/email/code',
    emailVerify: '/auth-service/api/auth/signup/email/verify',
    getUserData: '/auth-service/api/auth/me',
  },
  matching: {
    requests: '/matching-service/api/matching/requests',
    waves: (requestUuid: string) =>
      `/matching-service/api/matching/requests/${encodeURIComponent(requestUuid)}/waves`,
    requestStatus: (requestUuid: string) =>
      `/matching-service/api/matching/requests/${encodeURIComponent(requestUuid)}/status`,
  },
};
