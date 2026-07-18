import { create } from "zustand";
import AuthService from "../services/auth.service";

export const useAuthStore = create((set) => ({
  user: null,
  isAuthenticated: false,
  isLoading: false,
  error: null,

  login: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const user = await AuthService.login(email, password);
      set({ user, isAuthenticated: true, isLoading: false });
      return user;
    } catch (err) {
      const message = err.response?.data?.message || "Identifiants incorrects";
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  registerStudent: async (data) => {
    set({ isLoading: true, error: null });
    try {
      await AuthService.registerStudent(data);
      set({ isLoading: false });
    } catch (err) {
      const message = err.response?.data?.message || "Échec de l'inscription";
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  registerTeacher: async (formData) => {
    set({ isLoading: true, error: null });
    try {
      await AuthService.registerTeacher(formData);
      set({ isLoading: false });
    } catch (err) {
      const message = err.response?.data?.message || "Échec du dépôt de candidature";
      set({ error: message, isLoading: false });
      throw err;
    }
  },

  logout: async () => {
    set({ isLoading: true });
    try {
      await AuthService.logout();
    } catch (err) {
      console.error("Logout failed:", err);
    } finally {
      set({ user: null, isAuthenticated: false, isLoading: false, error: null });
    }
  },

  fetchProfile: async () => {
    // Check if token exists in client storage
    const token = typeof window !== "undefined" ? localStorage.getItem("accessToken") : null;
    if (!token) {
      set({ isAuthenticated: false, isLoading: false });
      return null;
    }

    set({ isLoading: true, error: null });
    try {
      const user = await AuthService.getProfile();
      set({ user, isAuthenticated: true, isLoading: false });
      return user;
    } catch (err) {
      // Token is invalid/expired and couldn't be refreshed
      set({ user: null, isAuthenticated: false, isLoading: false });
      return null;
    }
  },

  clearError: () => set({ error: null }),
}));

export default useAuthStore;
