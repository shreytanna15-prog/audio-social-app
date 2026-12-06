export type MessageRequestPrivacyApi = 'EVERYONE' | 'FOLLOWING' | 'NOBODY';

export type MeDto = {
  id: string;
  email: string;
  username: string;
  name: string | null;
  bio: string | null;
  avatarUrl: string | null;
  coverUrl: string | null;
  preferredGenres: string[];
  messageRequestPrivacy: MessageRequestPrivacyApi;
  canChangeUsername: boolean;
  usernameChangeAvailableAt: string | null;
  unreadNotificationCount: number;
  coinBalance: number;
  createdAt: string;
  updatedAt: string;
};

export type PatchProfileBody = {
  name?: string | null;
  bio?: string | null;
  username?: string;
  preferredGenres?: string[];
  messageRequestPrivacy?: MessageRequestPrivacyApi;
};

export type UsernameAvailability = {
  username: string;
  available: boolean;
};

export type ProfileImageContentType =
  | 'image/jpeg'
  | 'image/jpg'
  | 'image/png'
  | 'image/webp';

export type ProfileMediaUpload = {
  path: string;
  signedUrl: string;
};

export type ProfileMediaCompleteBody = {
  path: string;
  contentType: ProfileImageContentType;
};
