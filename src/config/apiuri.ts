export const matchApiUrl = {
  auth: {
    login: '/auth-service/api/auth/login',
    socialLogin: '/auth-service/api/auth/social/login',
    signup: '/auth-service/api/auth/signup/caregiver',
    loginIdCheck: '/auth-service/api/auth/signup/login-id/check',
    nicknameCheck: '/auth-service/api/auth/signup/nickname/check',
    emailCode: '/auth-service/api/auth/signup/email/code',
    emailVerify: '/auth-service/api/auth/signup/email/verify',
    findLoginId: '/auth-service/api/auth/find-login-id',
    passwordResetCode: '/auth-service/api/auth/password-reset/code',
    passwordResetVerify: '/auth-service/api/auth/password-reset/verify',
    passwordResetConfirm: '/auth-service/api/auth/password-reset/confirm',
    getUserData: '/auth-service/api/auth/me',
    account: '/auth-service/api/auth/accounts/me',
    bffSessions: '/auth-service/api/auth/bff-sessions',
    bffSessionRead: '/auth-service/api/auth/bff-sessions/read',
    bffSessionDelete: '/auth-service/api/auth/bff-sessions/delete',
  },
  matching: {
    consultations: '/matching-service/api/consultations',
    consultationStatus: (requestId: string) =>
      `/matching-service/api/consultations/${encodeURIComponent(requestId)}/matching`,
    consultationVeterinarian: (requestId: string) =>
      `/matching-service/api/consultations/${encodeURIComponent(requestId)}/veterinarian`,
    consultationCancel: (requestId: string) =>
      `/matching-service/api/consultations/${encodeURIComponent(requestId)}/cancellation`,
    consultationRelease: (requestId: string) =>
      `/matching-service/api/consultations/${encodeURIComponent(requestId)}/assignment-release`,
    medicalSubjects: '/matching-service/api/medical-subjects',
    symptoms: '/matching-service/api/symptoms',
  },
  board: {
    boards: '/board-service/api/boards',
    board: (boardUuid: string) => `/board-service/api/boards/${encodeURIComponent(boardUuid)}`,
    boardCategories: (boardUuid: string) =>
      `/board-service/api/boards/${encodeURIComponent(boardUuid)}/categories`,
    categories: '/board-service/api/categories',
    category: (categoryUuid: string) =>
      `/board-service/api/categories/${encodeURIComponent(categoryUuid)}`,
    posts: '/board-service/api/posts',
    post: (postUuid: string) => `/board-service/api/posts/${encodeURIComponent(postUuid)}`,
    like: (postUuid: string) => `/board-service/api/posts/${encodeURIComponent(postUuid)}/like`,
  },
  comment: {
    comments: (postUuid: string) =>
      `/comment-service/api/posts/${encodeURIComponent(postUuid)}/comments`,
    replies: (commentUuid: string) =>
      `/comment-service/api/comments/${encodeURIComponent(commentUuid)}/replies`,
  },
  media: {
    media: '/media-service/api/media',
    uploads: '/media-service/api/media/uploads',
    attachments: '/media-service/api/media/attachments',
    uploadComplete: (uploadId: string) =>
      `/media-service/api/media/uploads/${encodeURIComponent(uploadId)}/complete`,
    item: (mediaId: string) => `/media-service/api/media/${encodeURIComponent(mediaId)}`,
    file: (mediaId: string) => `/media-service/api/media/${encodeURIComponent(mediaId)}/file`,
  },
  member: {
    me: '/member-service/api/members/me',
    profile: (handle: string) => `/member-service/api/members/${encodeURIComponent(handle)}`,
    // PUT 팔로우, DELETE 언팔로우
    follow: (handle: string, targetHandle: string) =>
      `/member-service/api/members/${encodeURIComponent(handle)}/following/${encodeURIComponent(targetHandle)}`,
    following: (handle: string) =>
      `/member-service/api/members/${encodeURIComponent(handle)}/following`,
    followers: (handle: string) =>
      `/member-service/api/members/${encodeURIComponent(handle)}/followers`,
    followCounts: (handle: string) =>
      `/member-service/api/members/${encodeURIComponent(handle)}/follow-counts`,
    internalProfile: (accountId: string) =>
      `/member-service/api/internal/profiles/${encodeURIComponent(accountId)}`,
    nicknameAvailability: '/member-service/api/internal/nicknames/availability',
  },
  moderation: {
    reports: '/moderation-service/api/reports',
    myReports: '/moderation-service/api/reports/me',
    reportReasons: '/moderation-service/api/report-reasons',
  },
  notification: {
    notifications: '/notification-service/api/notifications',
    unreadCount: '/notification-service/api/notifications/unread-count',
    readAll: '/notification-service/api/notifications/read-all',
    read: (notificationId: string) =>
      `/notification-service/api/notifications/${encodeURIComponent(notificationId)}/read`,
    stream: '/notification-service/api/notifications/stream',
  },
  pet: {
    pets: '/pet-service/api/pets',
    catalog: '/pet-service/api/pet-catalog',
    pet: (petId: string) => `/pet-service/api/pets/${encodeURIComponent(petId)}`,
    vaccinations: (petId: string) =>
      `/pet-service/api/pets/${encodeURIComponent(petId)}/vaccinations`,
    vaccination: (petId: string, vaccinationId: string) =>
      `/pet-service/api/pets/${encodeURIComponent(petId)}/vaccinations/${encodeURIComponent(vaccinationId)}`,
    vaccineNames: '/pet-service/api/vaccine-names',
  },
};
