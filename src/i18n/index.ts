import { Language, Translations } from './types';
import { en } from './en';
import { nl } from './nl';

const translations: Record<Language, Translations> = {
  en,
  nl,
};

export function getTranslation(language: Language): Translations {
  return translations[language] || translations.en;
}

export * from './types';
export { en, nl };
