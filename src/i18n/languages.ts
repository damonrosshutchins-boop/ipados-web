export type LocaleCode = 'en' | 'es' | 'fr' | 'de' | 'it' | 'zh' | 'ja' | 'ko' | 'pt';

export interface LanguageOption {
  /** Stored value in OS state and used as the translation lookup name. */
  name: string;
  /** Native name shown in pickers. */
  label: string;
  code: LocaleCode;
  /** BCP 47 locale for dates, times, and numbers. */
  locale: string;
}

export const LANGUAGES: readonly LanguageOption[] = [
  { name: 'English', label: 'English', code: 'en', locale: 'en-US' },
  { name: 'Spanish', label: 'Español', code: 'es', locale: 'es-ES' },
  { name: 'French', label: 'Français', code: 'fr', locale: 'fr-FR' },
  { name: 'German', label: 'Deutsch', code: 'de', locale: 'de-DE' },
  { name: 'Italian', label: 'Italiano', code: 'it', locale: 'it-IT' },
  { name: 'Chinese (Simplified)', label: '简体中文', code: 'zh', locale: 'zh-CN' },
  { name: 'Japanese', label: '日本語', code: 'ja', locale: 'ja-JP' },
  { name: 'Korean', label: '한국어', code: 'ko', locale: 'ko-KR' },
  { name: 'Portuguese', label: 'Português', code: 'pt', locale: 'pt-BR' },
];

export function languageInfo(name: string): LanguageOption {
  return LANGUAGES.find((lang) => lang.name === name) ?? LANGUAGES[0];
}

export function normalizeLanguageName(name: string): string {
  return languageInfo(name).name;
}

export function localeForLanguage(name: string): string {
  return languageInfo(name).locale;
}
