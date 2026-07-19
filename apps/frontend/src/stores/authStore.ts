import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import api from '../lib/api';

export interface AuthUser {
  id: number;
  email: string;
  role: 'customer' | 'receptionist' | 'technician' | 'manager' | 'super_admin';
  fullName?: string;
  avatarUrl?: string;
  designation?: string;
  employeeId?: string;
  loyaltyPoints?: number;
  workshopLocationId?: number;
}

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isHydrating: boolean;
  login: (userData: AuthUser) => void;
  logout: () => void;
  hydrate: () => Promise<void>;
  setHydrating: (v: boolean) => void;
}

let hydrationPromise: Promise<any> | null = null;

export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      user: null,
      isAuthenticated: false,
      isHydrating: true,
      login: (userData) => {
        localStorage.setItem('carcare_logged_in', 'true');
        set({ user: userData, isAuthenticated: true });
      },
      logout: () => {
        localStorage.removeItem('carcare_logged_in');
        // Only call backend logout if we were logged in
        if (get().isAuthenticated) {
          api.post('/auth/logout').catch(() => {});
        }
        set({ user: null, isAuthenticated: false });
      },
      setHydrating: (v) => set({ isHydrating: v }),
      hydrate: async () => {
        // If there's no login marker in local storage, we know they are a guest.
        // We can skip calling the backend altogether!
        if (localStorage.getItem('carcare_logged_in') !== 'true') {
          set({ user: null, isAuthenticated: false, isHydrating: false });
          return null;
        }

        if (hydrationPromise) {
          return hydrationPromise;
        }

        set({ isHydrating: true });
        
        hydrationPromise = api.get('/auth/me')
          .then(({ data }) => {
            if (data) {
              set({ user: data, isAuthenticated: true, isHydrating: false });
            } else {
              localStorage.removeItem('carcare_logged_in');
              set({ user: null, isAuthenticated: false, isHydrating: false });
            }
            return data;
          })
          .catch((error) => {
            // A network error (server unreachable) is not proof the session is invalid -
            // keep the persisted login state so a later request can retry instead of
            // silently signing the user out on a refresh that raced a slow/down backend.
            if (!error?.response) {
              set({ isHydrating: false });
              return null;
            }
            localStorage.removeItem('carcare_logged_in');
            set({ user: null, isAuthenticated: false, isHydrating: false });
            return null;
          })
          .finally(() => {
            hydrationPromise = null;
          });

        return hydrationPromise;
      },
    }),
    {
      name: 'carcare-auth',
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated }),
    }
  )
);

// Role helpers
export const isAdmin = (user: AuthUser | null) => user?.role === 'super_admin';
export const isStaff = (user: AuthUser | null) => ['super_admin', 'receptionist', 'technician', 'manager'].includes(user?.role || '');
export const isCustomer = (user: AuthUser | null) => user?.role === 'customer';

export const getDashboardPath = (role: string) => {
  if (role === 'super_admin') return '/admin';
  if (role === 'technician') return '/technician';
  if (role === 'manager') return '/manager';
  if (role === 'receptionist') return '/receptionist';
  return '/dashboard';
};
