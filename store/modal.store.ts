// store/modal.store.ts
import { create } from 'zustand';

interface ModalStore {
  activeModal: string | null;
  open: (id: string) => void;
  close: () => void;
}

export const useModalStore = create<ModalStore>((set) => ({
  activeModal: null,
  open: (id) => set({ activeModal: id }),
  close: () => set({ activeModal: null }),
}));
