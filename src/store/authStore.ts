import { create } from "zustand";
import type { AuthUser } from "../types/weibo";

interface AuthState {
  user: AuthUser | null;
  setUser: (user: AuthUser | null) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  setUser: (user) => {
    if (user) {
      localStorage.setItem("weiboclient.user", JSON.stringify(user));
    } else {
      localStorage.removeItem("weiboclient.user");
    }
    set({ user });
  },
  logout: () => {
    localStorage.removeItem("weiboclient.user");
    set({ user: null });
  },
}));
