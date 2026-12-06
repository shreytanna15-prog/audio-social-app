import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import {
  createJSONStorage,
  persist,
  type StateStorage,
} from 'zustand/middleware';

/** Who may send this user a message request. Local-only until backend sync. */
export type MessageRequestPrivacy = 'everyone' | 'following' | 'nobody';

type ChatPrivacyState = {
  whoCanMessage: MessageRequestPrivacy;
  setWhoCanMessage: (value: MessageRequestPrivacy) => void;
};

const DEFAULTS = {
  whoCanMessage: 'everyone' as MessageRequestPrivacy,
};

const ssrSafeStorage: StateStorage = {
  getItem: async (name) => {
    if (typeof window === 'undefined') {
      return null;
    }
    return AsyncStorage.getItem(name);
  },
  setItem: async (name, value) => {
    if (typeof window === 'undefined') {
      return;
    }
    await AsyncStorage.setItem(name, value);
  },
  removeItem: async (name) => {
    if (typeof window === 'undefined') {
      return;
    }
    await AsyncStorage.removeItem(name);
  },
};

export const useChatPrivacyStore = create<ChatPrivacyState>()(
  persist(
    (set) => ({
      ...DEFAULTS,
      setWhoCanMessage: (whoCanMessage) => set({ whoCanMessage }),
    }),
    {
      name: 'vibeogram.chat-privacy',
      storage: createJSONStorage(() => ssrSafeStorage),
      partialize: (state) => ({
        whoCanMessage: state.whoCanMessage,
      }),
    },
  ),
);

export const MESSAGE_REQUEST_PRIVACY_OPTIONS: {
  value: MessageRequestPrivacy;
  title: string;
  subtitle: string;
}[] = [
  {
    value: 'everyone',
    title: 'Everyone',
    subtitle: 'Anyone can send you a message request',
  },
  {
    value: 'following',
    title: 'People you follow',
    subtitle: 'Only accounts you follow can request',
  },
  {
    value: 'nobody',
    title: 'No one',
    subtitle: 'New message requests are blocked',
  },
];

export function messageRequestPrivacyLabel(
  value: MessageRequestPrivacy,
): string {
  switch (value) {
    case 'everyone':
      return 'Everyone';
    case 'following':
      return 'People you follow';
    case 'nobody':
      return 'No one';
  }
}

export type MessageRequestPrivacyApi = 'EVERYONE' | 'FOLLOWING' | 'NOBODY';

export function toLocalMessageRequestPrivacy(
  value: MessageRequestPrivacyApi | null | undefined,
): MessageRequestPrivacy {
  switch (value) {
    case 'FOLLOWING':
      return 'following';
    case 'NOBODY':
      return 'nobody';
    case 'EVERYONE':
    default:
      return 'everyone';
  }
}

export function toApiMessageRequestPrivacy(
  value: MessageRequestPrivacy,
): MessageRequestPrivacyApi {
  switch (value) {
    case 'following':
      return 'FOLLOWING';
    case 'nobody':
      return 'NOBODY';
    case 'everyone':
      return 'EVERYONE';
  }
}
