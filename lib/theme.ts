import { useWindowDimensions } from 'react-native';
/**
 * GiftLedger design tokens.
 * Identity: "the gift tag ledger". Deep plum #4A1942 with apricot
 * #F4A261 on warm ivory, Fraunces serif display type, gift tag shaped
 * cards with a punched hole and string notch, a vertical deadline
 * timeline home with big days left numbers, top segmented tabs on
 * wide screens and a plum bottom bar with an apricot active pill on
 * phones. Deliberately unlike RentReady (blueprint navy, Archivo,
 * left rail, floorplan hero) and WarmCheck (amber hearth arch, dock).
 */
export const palette = {
  deep: '#4A1942', deepDark: '#33102D', creamSoft: '#F3E2EC',
  ember: '#F4A261', emberDeep: '#B85C1E', emberSoft: '#FDEBD9',
  amber: '#E9C46A', amberDeep: '#8A6414', amberSoft: '#FBF0D2',
  clay: '#8E4585', claySoft: '#F0DCEC',
  ground: '#FBF3E7', groundDeep: '#F3E2EC',
  surface: '#FFFDF8', surfaceSoft: '#F8EBDD',
  ink: '#3B1234', inkSoft: '#6E4464', inkLight: '#A07E97',
  body: '#4E2A46', muted: '#E4CBD9', line: 'rgba(74, 25, 66, 0.18)',
  ok: '#2A7F62', okSoft: '#DDF0E6', warn: '#8A6414', warnSoft: '#FBF0D2',
  error: '#B3261E', errorSoft: '#FBE3E0', success: '#2A7F62', successSoft: '#DDF0E6',
  glass: 'rgba(255, 253, 248, 0.84)', glassStrong: 'rgba(255, 253, 248, 0.96)',
  plum: '#4A1942', plumDark: '#33102D', plumSoft: '#F0DCEC',
  apricot: '#F4A261', apricotDeep: '#B85C1E', apricotSoft: '#FDEBD9',
  ivory: '#FBF3E7', rose: '#C1668F',
} as const;
export const spacing = { xs: 4, sm: 8, md: 16, lg: 24, xl: 32, xxl: 48 } as const;
export const radii = { sm: 10, md: 16, card: 26, sheet: 34, pill: 999, input: 16 } as const;
export const font = { display: 'Fraunces_800ExtraBold', displayHeavy: 'Fraunces_800ExtraBold', bold: 'Fraunces_700Bold' } as const;
export const type = {
  display: { fontFamily: font.display, fontSize: 36, lineHeight: 41, letterSpacing: -0.3 },
  displayWide: { fontFamily: font.display, fontSize: 50, lineHeight: 56, letterSpacing: -0.4 },
  dialNumber: { fontFamily: font.display, fontSize: 64, lineHeight: 68, letterSpacing: -1 },
  title: { fontFamily: font.display, fontSize: 23, lineHeight: 29, letterSpacing: -0.2 },
  subtitle: { fontSize: 17, lineHeight: 24, fontWeight: '700' as const },
  body: { fontSize: 15, lineHeight: 22, fontWeight: '400' as const },
  bodyStrong: { fontSize: 15, lineHeight: 22, fontWeight: '700' as const },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: '600' as const, letterSpacing: 0.6 },
  label: { fontSize: 11, lineHeight: 14, fontWeight: '700' as const, letterSpacing: 1.2 },
} as const;
export const shadows = {
  card: { shadowColor: '#4A1942', shadowOffset: { width: 0, height: 10 }, shadowOpacity: 0.14, shadowRadius: 22, elevation: 6 },
  glow: { shadowColor: '#F4A261', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.45, shadowRadius: 18, elevation: 8 },
  float: { shadowColor: '#4A1942', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.12, shadowRadius: 12, elevation: 3 },
} as const;
export type Breakpoint = 'compact' | 'medium' | 'wide' | 'desktop';
export interface Responsive { breakpoint: Breakpoint; width: number; contentMaxWidth: number; pad: number; columns: number; twoPane: boolean; rail: boolean; display: typeof type.display | typeof type.displayWide; }
/** Breakpoints cover 360/390/430 phones, 600 foldable folded, 840 tablet/unfolded, 1024 and 1440 desktop. rail=false: wide screens use top segmented tabs instead of a side rail. */
export function useResponsive(): Responsive {
  const { width } = useWindowDimensions();
  if (width < 600) return { breakpoint: 'compact', width, contentMaxWidth: width, pad: 18, columns: 2, twoPane: false, rail: false, display: type.display };
  if (width < 840) return { breakpoint: 'medium', width, contentMaxWidth: 660, pad: 24, columns: 3, twoPane: false, rail: false, display: type.displayWide };
  if (width < 1280) return { breakpoint: 'wide', width, contentMaxWidth: 1000, pad: 30, columns: 4, twoPane: true, rail: false, display: type.displayWide };
  return { breakpoint: 'desktop', width, contentMaxWidth: 1140, pad: 36, columns: 4, twoPane: true, rail: false, display: type.displayWide };
}
