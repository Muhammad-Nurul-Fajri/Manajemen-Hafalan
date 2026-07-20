import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

export interface UserAuthData {
  id: number;
  email: string;
  name: string;
  avatar: string | null;
  role: "ADMIN" | "USTADZ" | "PARENT";
  teacher?: {
    id: number;
    nip: string | null;
    gender: string;
    phone: string | null;
    address: string | null;
  } | null;
  parent?: {
    id: number;
    fatherName: string;
    motherName: string | null;
    phone: string | null;
    address: string | null;
  } | null;
}

export interface AuthState {
  user: UserAuthData | null;
  token: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  setAuth: (user: UserAuthData, token: string) => void;
  clearAuth: () => void;
  updateUser: (user: Partial<UserAuthData>) => void;
  setLoading: (loading: boolean) => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,
      isLoading: false,
      setAuth: (user, token) => set({ user, token, isAuthenticated: true }),
      clearAuth: () => set({ user: null, token: null, isAuthenticated: false }),
      updateUser: (updatedUser) =>
        set((state) => ({
          user: state.user ? { ...state.user, ...updatedUser } : null,
        })),
      setLoading: (isLoading) => set({ isLoading }),
    }),
    {
      name: "subulussalam-auth-store",
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        user: state.user,
        token: state.token,
        isAuthenticated: state.isAuthenticated,
      }),
    }
  )
);
