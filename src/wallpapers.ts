export interface Wallpaper {
  id: string;
  name: string;
  css: string;
}

export const WALLPAPERS: Wallpaper[] = [
  {
    id: 'sequoia',
    name: 'Sequoia Sunrise',
    css: 'radial-gradient(90% 75% at 82% 8%, #ffd08a 0%, rgba(255,208,138,0) 55%), radial-gradient(80% 65% at 8% 92%, #ff5f8f 0%, rgba(255,95,143,0) 62%), linear-gradient(150deg, #1b1464 0%, #4a2fbd 34%, #d5337d 68%, #ff9a5a 100%)',
  },
  {
    id: 'ocean',
    name: 'Deep Ocean',
    css: 'radial-gradient(85% 60% at 22% 12%, #6ee7f9 0%, rgba(110,231,249,0) 58%), radial-gradient(90% 70% at 82% 88%, #1d4ed8 0%, rgba(29,78,216,0) 62%), linear-gradient(160deg, #071a3a 0%, #0e4a8a 48%, #0ea5b7 100%)',
  },
  {
    id: 'aurora',
    name: 'Aurora',
    css: 'radial-gradient(65% 55% at 18% 22%, #34d399 0%, rgba(52,211,153,0) 58%), radial-gradient(55% 50% at 78% 26%, #818cf8 0%, rgba(129,140,248,0) 58%), radial-gradient(85% 65% at 55% 95%, #f472b6 0%, rgba(244,114,182,0) 62%), linear-gradient(170deg, #040b14 0%, #0b2a3a 55%, #1e1b4b 100%)',
  },
  {
    id: 'bloom',
    name: 'Bloom',
    css: 'radial-gradient(70% 60% at 20% 12%, #fbbf24 0%, rgba(251,191,36,0) 55%), radial-gradient(60% 55% at 85% 20%, #f472b6 0%, rgba(244,114,182,0) 58%), linear-gradient(155deg, #3b0764 0%, #9d174d 50%, #f97316 110%)',
  },
  {
    id: 'midnight',
    name: 'Midnight',
    css: 'radial-gradient(65% 50% at 72% 12%, #334155 0%, rgba(51,65,85,0) 60%), radial-gradient(60% 50% at 15% 85%, #312e81 0%, rgba(49,46,129,0) 60%), linear-gradient(165deg, #020617 0%, #0f172a 55%, #1e1b4b 100%)',
  },
  {
    id: 'sahara',
    name: 'Sahara',
    css: 'radial-gradient(80% 65% at 22% 10%, #ffe29f 0%, rgba(255,226,159,0) 55%), linear-gradient(155deg, #7c2d12 0%, #e0603c 45%, #f6a35c 100%)',
  },
  {
    id: 'lagoon',
    name: 'Lagoon',
    css: 'radial-gradient(75% 60% at 78% 15%, #a7f3d0 0%, rgba(167,243,208,0) 58%), radial-gradient(85% 70% at 12% 85%, #0ea5e9 0%, rgba(14,165,233,0) 62%), linear-gradient(160deg, #052e2b 0%, #0f766e 48%, #075985 100%)',
  },
  {
    id: 'graphite',
    name: 'Graphite',
    css: 'radial-gradient(70% 60% at 28% 18%, #64748b 0%, rgba(100,116,139,0) 62%), linear-gradient(160deg, #0b0f19 0%, #1f2937 55%, #374151 100%)',
  },
];

export function wallpaperCss(id: string): string {
  return (WALLPAPERS.find((w) => w.id === id) ?? WALLPAPERS[0]).css;
}

export function wallpaperName(id: string): string {
  return (WALLPAPERS.find((w) => w.id === id) ?? WALLPAPERS[0]).name;
}
