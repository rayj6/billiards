import { create } from 'zustand';

interface AuthUiState {
  loginError: string | null;
  registerError: string | null;
  isSubmitting: boolean;
  setLoginError: (error: string | null) => void;
  setRegisterError: (error: string | null) => void;
  setIsSubmitting: (value: boolean) => void;
  reset: () => void;
}

export const useAuthUiStore = create<AuthUiState>((set) => ({
  loginError: null,
  registerError: null,
  isSubmitting: false,
  setLoginError: (loginError) => set({ loginError }),
  setRegisterError: (registerError) => set({ registerError }),
  setIsSubmitting: (isSubmitting) => set({ isSubmitting }),
  reset: () => set({ loginError: null, registerError: null, isSubmitting: false }),
}));
