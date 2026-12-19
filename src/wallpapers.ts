export interface Wallpaper {
  id: string;
  name: string;
  css: string;
}

/**
 * All wallpapers are drawn with CSS gradients. They are fan-made artwork,
 * not copies of Apple wallpapers. "sequoia" is the default iPadOS 26-style look.
 */
export const WALLPAPERS: Wallpaper[] = [
  {
    id: 'sequoia',
    name: 'iPadOS 26',
    css: 'radial-gradient(44% 42% at 16% 14%, #ff9a3d 0%, rgba(255,154,61,0) 62%), radial-gradient(40% 38% at 84% 8%, #7a5cff 0%, rgba(122,92,255,0) 64%), radial-gradient(52% 50% at 88% 78%, #ff3d9a 0%, rgba(255,61,154,0) 62%), radial-gradient(48% 46% at 12% 88%, #16c8ff 0%, rgba(22,200,255,0) 64%), radial-gradient(38% 36% at 46% 44%, #ffd36b 0%, rgba(255,211,107,0) 60%), radial-gradient(30% 30% at 66% 58%, #35d6a4 0%, rgba(53,214,164,0) 64%), linear-gradient(155deg, #0e0f3d 0%, #2a1a86 36%, #143c9e 68%, #0b6cb6 100%)',
  },
  {
    id: 'ocean',
    name: 'Ocean',
    css: 'radial-gradient(46% 44% at 20% 10%, #7fe9ff 0%, rgba(127,233,255,0) 60%), radial-gradient(52% 48% at 86% 30%, #2f6bff 0%, rgba(47,107,255,0) 62%), radial-gradient(50% 48% at 70% 92%, #00c2c7 0%, rgba(0,194,199,0) 62%), linear-gradient(160deg, #05132e 0%, #0b3a74 44%, #0d6aa8 74%, #0fa2b8 100%)',
  },
  {
    id: 'aurora',
    name: 'Aurora',
    css: 'radial-gradient(50% 46% at 16% 20%, #2fe8a7 0%, rgba(47,232,167,0) 60%), radial-gradient(44% 42% at 80% 16%, #6d7dff 0%, rgba(109,125,255,0) 62%), radial-gradient(52% 46% at 62% 88%, #ff5fd2 0%, rgba(255,95,210,0) 62%), radial-gradient(30% 30% at 40% 56%, #7ff7ff 0%, rgba(127,247,255,0) 60%), linear-gradient(170deg, #030812 0%, #082436 48%, #141243 100%)',
  },
  {
    id: 'bloom',
    name: 'Bloom',
    css: 'radial-gradient(48% 44% at 18% 12%, #ffc24a 0%, rgba(255,194,74,0) 60%), radial-gradient(44% 42% at 84% 18%, #ff5fa2 0%, rgba(255,95,162,0) 62%), radial-gradient(52% 48% at 70% 90%, #ff7a3d 0%, rgba(255,122,61,0) 62%), radial-gradient(36% 34% at 34% 62%, #b14bff 0%, rgba(177,75,255,0) 62%), linear-gradient(155deg, #2a0a54 0%, #7a1a6e 46%, #e0447a 82%, #ff9a5a 100%)',
  },
  {
    id: 'midnight',
    name: 'Midnight',
    css: 'radial-gradient(40% 36% at 74% 10%, #3d4a7a 0%, rgba(61,74,122,0) 62%), radial-gradient(46% 42% at 12% 86%, #3a2f8f 0%, rgba(58,47,143,0) 62%), radial-gradient(30% 30% at 50% 50%, #1f3f7a 0%, rgba(31,63,122,0) 64%), linear-gradient(165deg, #02040c 0%, #0a1024 55%, #15123a 100%)',
  },
  {
    id: 'sahara',
    name: 'Sahara',
    css: 'radial-gradient(50% 46% at 20% 8%, #ffe0a0 0%, rgba(255,224,160,0) 60%), radial-gradient(46% 44% at 84% 24%, #ff7a59 0%, rgba(255,122,89,0) 62%), radial-gradient(52% 48% at 58% 92%, #e8567f 0%, rgba(232,86,127,0) 62%), linear-gradient(155deg, #4a1520 0%, #a5332f 42%, #e2653c 74%, #f7a35c 100%)',
  },
  {
    id: 'lagoon',
    name: 'Lagoon',
    css: 'radial-gradient(46% 42% at 80% 12%, #b6ffd9 0%, rgba(182,255,217,0) 60%), radial-gradient(50% 46% at 14% 84%, #1ea8ff 0%, rgba(30,168,255,0) 62%), radial-gradient(40% 38% at 48% 48%, #1fe0b0 0%, rgba(31,224,176,0) 62%), linear-gradient(160deg, #032222 0%, #0b5a54 46%, #0b6f8e 76%, #0f8fc0 100%)',
  },
  {
    id: 'graphite',
    name: 'Graphite',
    css: 'radial-gradient(44% 40% at 26% 16%, #7b8496 0%, rgba(123,132,150,0) 62%), radial-gradient(46% 42% at 80% 82%, #3f4757 0%, rgba(63,71,87,0) 62%), linear-gradient(160deg, #0a0c12 0%, #1b1f2a 55%, #2d3340 100%)',
  },
];

export function wallpaperCss(id: string): string {
  return (WALLPAPERS.find((w) => w.id === id) ?? WALLPAPERS[0]).css;
}

export function wallpaperName(id: string): string {
  return (WALLPAPERS.find((w) => w.id === id) ?? WALLPAPERS[0]).name;
}
