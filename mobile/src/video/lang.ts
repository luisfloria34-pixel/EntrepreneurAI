// Which film a person sees. Saved as "fr" (with captions), "de:0" (without), "off" (old: app language without) or null (follow the app).
export function filmLang(saved: string | null, app: string): { lang: string; captions: boolean } {
  const spoken = (l: string) => l === 'de' || l === 'en';
  if (!saved || saved === 'off') return { lang: app, captions: !saved && !spoken(app) };
  const [lang, on] = saved.split(':');
  return { lang, captions: on !== '0' };
}
