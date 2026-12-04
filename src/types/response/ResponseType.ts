export interface ResponseType<T> {
  data: T;
  error: string | null;
  success: boolean;
}

export type authType = {
  userId: string;
  email: string;
  name: string;
  profileImageUrl: string;
};
