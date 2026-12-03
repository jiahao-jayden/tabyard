import { browser } from 'wxt/browser';
import en from '@/locales/en.json';
import zhCN from '@/locales/zh-CN.json';

export function resolveXLabels(preference: unknown, pageLanguage = '') {
  const language = pageLanguage.toLowerCase().split('-')[0];
  if (language === 'zh') return zhCN;
  if (language === 'en') return en;
  const zh = preference === 'zh-CN' || (preference !== 'en' && navigator.language.toLowerCase().startsWith('zh'));
  return zh ? zhCN : en;
}

export async function loadXLabels() {
  const { language } = await browser.storage.local.get('language');
  return resolveXLabels(language);
}
