import { create } from 'zustand';

type ToastType = 'success' | 'error' | 'info';

interface UIState {
    toast: {
        visible: boolean;
        message: string;
        type: ToastType;
    };
    showToast: (message: string, type?: ToastType) => void;
    hideToast: () => void;
}

export const useUIStore = create<UIState>((set) => ({
    toast: {
        visible: false,
        message: '',
        type: 'info',
    },
    showToast: (message, type = 'info') => {
        set({ toast: { visible: true, message, type } });
        setTimeout(() => {
            set((state) => ({ toast: { ...state.toast, visible: false } }));
        }, 3000);
    },
    hideToast: () => set((state) => ({ toast: { ...state.toast, visible: false } })),
}));
