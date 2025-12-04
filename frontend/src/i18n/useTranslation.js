import translations from './translations.js';
import useLanguageStore from '../stores/languageStore.js';

const getNestedValue = (obj, path) => {
  return path.split('.').reduce((acc, key) => (acc && acc[key] !== undefined ? acc[key] : undefined), obj);
};

export default function useTranslation() {
  const language = useLanguageStore((state) => state.language);
  const setLanguage = useLanguageStore((state) => state.setLanguage);
  const toggleLanguage = useLanguageStore((state) => state.toggleLanguage);

  const t = (path, fallback) => {
    const value = getNestedValue(translations[language], path);
    return value !== undefined ? value : fallback ?? path;
  };

  const statusLabel = (status) => translations[language]?.statuses?.[status] || status;
  const priorityLabel = (priority) => translations[language]?.priorities?.[priority] || priority;

  return { language, setLanguage, toggleLanguage, t, statusLabel, priorityLabel };
}
