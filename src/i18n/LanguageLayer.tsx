import { useEffect } from 'react';
import { useOS } from '../state';
import { languageInfo, normalizeLanguageName } from './languages';
import { loadDictionary, setActiveDictionary, startTranslator, stopTranslator } from './index';

/**
 * Keeps the interface in the selected language. It watches the app root, so
 * text and labels added by any app or overlay are translated as they appear.
 */
export function LanguageLayer() {
  const { state } = useOS();
  const languageName = normalizeLanguageName(state.language);

  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.app-root');
    if (!root) return;
    startTranslator(root);
    return () => stopTranslator(root);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const info = languageInfo(languageName);
    document.documentElement.lang = info.locale;
    if (info.code === 'en') {
      setActiveDictionary(languageName, {});
      return;
    }
    void loadDictionary(info.code)
      .then((dict) => {
        if (!cancelled) setActiveDictionary(languageName, dict);
      })
      .catch(() => {
        if (!cancelled) setActiveDictionary(languageName, {});
      });
    return () => {
      cancelled = true;
    };
  }, [languageName]);

  return null;
}
