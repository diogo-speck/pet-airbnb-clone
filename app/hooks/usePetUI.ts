import { create } from "zustand";

interface PetSearchState {
  isOpen: boolean;
  step: number;
  open: (step?: number) => void;
  close: () => void;
  setStep: (step: number) => void;
}

export const usePetSearch = create<PetSearchState>((set) => ({
  isOpen: false,
  step: 0,
  open: (step = 0) => set({ isOpen: true, step }),
  close: () => set({ isOpen: false }),
  setStep: (step) => set({ step }),
}));

interface HostModalState {
  isOpen: boolean;
  onOpen: () => void;
  onClose: () => void;
}

export const useHostModal = create<HostModalState>((set) => ({
  isOpen: false,
  onOpen: () => set({ isOpen: true }),
  onClose: () => set({ isOpen: false }),
}));

interface AuthModalState {
  isOpen: boolean;
  mode: "login" | "register";
  open: (mode?: "login" | "register") => void;
  close: () => void;
}

export const useAuthModal = create<AuthModalState>((set) => ({
  isOpen: false,
  mode: "login",
  open: (mode = "login") => set({ isOpen: true, mode }),
  close: () => set({ isOpen: false }),
}));
