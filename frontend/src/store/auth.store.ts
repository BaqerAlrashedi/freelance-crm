import { create } from 'zustand';
import { User, Organization } from '../types';

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

interface AuthStore {
  user: User | null;
  organization: Organization | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  setAuth: (user: User, org: Organization, tokens: AuthTokens) => void;
  logout: () => void;
  updateOrg: (org: Partial<Organization>) => void;
}

function loadFromStorage(): Partial<AuthStore> {
  if (typeof window === 'undefined') return {};
  try {
    const user = localStorage.getItem('user');
    const organization = localStorage.getItem('organization');
    const accessToken = localStorage.getItem('accessToken');
    const refreshToken = localStorage.getItem('refreshToken');
    if (user && accessToken) {
      return {
        user: JSON.parse(user),
        organization: organization ? JSON.parse(organization) : null,
        accessToken,
        refreshToken,
        isAuthenticated: true,
      };
    }
  } catch {
    // ignore parse errors
  }
  return {};
}

export const useAuthStore = create<AuthStore>((set, get) => ({
  user: null,
  organization: null,
  accessToken: null,
  refreshToken: null,
  isAuthenticated: false,
  ...loadFromStorage(),

  setAuth: (user, org, tokens) => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('user', JSON.stringify(user));
      localStorage.setItem('organization', JSON.stringify(org));
      localStorage.setItem('accessToken', tokens.accessToken);
      localStorage.setItem('refreshToken', tokens.refreshToken);
    }
    set({
      user,
      organization: org,
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
      isAuthenticated: true,
    });
  },

  logout: () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('user');
      localStorage.removeItem('organization');
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
    }
    set({
      user: null,
      organization: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
    });
  },

  updateOrg: (orgUpdate) => {
    const current = get().organization;
    if (!current) return;
    const updated = { ...current, ...orgUpdate };
    if (typeof window !== 'undefined') {
      localStorage.setItem('organization', JSON.stringify(updated));
    }
    set({ organization: updated });
  },
}));
