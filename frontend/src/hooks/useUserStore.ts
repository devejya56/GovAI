import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export interface UserProfile {
  age: string;
  gender: string;
  state: string;
  district: string;
  pincode: string;
  annualIncome: string;
  occupation: string;
  category: string;
}

interface UserState {
  profile: UserProfile | null;
  setProfile: (profile: UserProfile) => void;
  clearProfile: () => void;
  isWizardOpen: boolean;
  openWizard: () => void;
  closeWizard: () => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      profile: null,
      setProfile: (profile) => set({ profile }),
      clearProfile: () => set({ profile: null }),
      isWizardOpen: false,
      openWizard: () => set({ isWizardOpen: true }),
      closeWizard: () => set({ isWizardOpen: false }),
    }),
    {
      name: 'gov-ai-user-storage',
    }
  )
);
