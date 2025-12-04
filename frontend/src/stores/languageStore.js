import { create } from 'zustand';

const getInitialLanguage = () => {
  if (typeof window !== 'undefined') {
    return localStorage.getItem('language') || 'ru';
  }
  return 'ru';
};

const persistLanguage = (language) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem('language', language);
  }
};

const useLanguageStore = create((set) => ({
  language: getInitialLanguage(),
  setLanguage: (language) => {
    persistLanguage(language);
    set({ language });
  },
  toggleLanguage: () =>
    set((state) => {
      const next = state.language === 'ru' ? 'uz' : 'ru';
      persistLanguage(next);
      return { language: next };
    })
}));

export default useLanguageStore;
