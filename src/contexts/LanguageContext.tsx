import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { Language, Translations, getTranslation } from '../i18n';
import { supabase } from '../lib/supabase';
import { useAuth } from './AuthContext';

interface LanguageContextType {
  language: Language;
  translations: Translations;
  setLanguage: (lang: Language) => Promise<void>;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

const LANGUAGE_STORAGE_KEY = 'pt_prep_language';

function getBrowserLanguage(): Language {
  const browserLang = navigator.language.toLowerCase();
  if (browserLang.startsWith('nl')) {
    return 'nl';
  }
  return 'en';
}

function getStoredLanguage(): Language | null {
  const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
  if (stored === 'en' || stored === 'nl') {
    return stored;
  }
  return null;
}

function storeLanguage(lang: Language): void {
  localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { user, trainer } = useAuth();
  const [language, setLanguageState] = useState<Language>(() => {
    return getStoredLanguage() || getBrowserLanguage();
  });
  const [translations, setTranslations] = useState<Translations>(getTranslation(language));

  useEffect(() => {
    if (trainer?.preferred_language) {
      const trainerLang = trainer.preferred_language as Language;
      if (trainerLang !== language) {
        setLanguageState(trainerLang);
        setTranslations(getTranslation(trainerLang));
        storeLanguage(trainerLang);
      }
    }
  }, [trainer?.preferred_language]);

  const setLanguage = async (lang: Language) => {
    setLanguageState(lang);
    setTranslations(getTranslation(lang));
    storeLanguage(lang);

    if (user && trainer) {
      try {
        const { error } = await supabase
          .from('personal_trainers')
          .update({ preferred_language: lang })
          .eq('trainer_id', trainer.trainer_id);

        if (error) {
          console.error('Error updating language preference:', error);
        }
      } catch (err) {
        console.error('Error updating language preference:', err);
      }
    }
  };

  const value = {
    language,
    translations,
    setLanguage,
  };

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}
