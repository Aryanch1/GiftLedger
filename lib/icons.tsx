import React from 'react';
import Svg, { Circle, Path, Rect } from 'react-native-svg';
import { palette } from './theme';
/**
 * GiftLedger mark: a plum gift box with an apricot ribbon and bow,
 * plus a small punched gift tag hanging off the side. Fill 0..1
 * lifts the lid, which doubles as the refresh motif.
 */
export function GiftMark({ size = 56, fill = 0.6 }: { size?: number; fill?: number }) {
  const lidY = 20 - fill * 5;
  return (
    <Svg width={size} height={size} viewBox="0 0 64 64">
      <Rect x={2} y={2} width={60} height={60} rx={16} fill={palette.plum} />
      <Path d="M32 18 C26 8 16 10 18 16 C20 21 28 20 32 18 C36 20 44 21 46 16 C48 10 38 8 32 18 Z" fill="none" stroke={palette.apricot} strokeWidth={3} />
      <Rect x={12} y={lidY} width={40} height={8} rx={3} fill={palette.apricot} />
      <Rect x={15} y={28} width={34} height={24} rx={3} fill="none" stroke="#FFFFFF" strokeWidth={3} />
      <Rect x={29} y={28} width={6} height={24} fill={palette.apricot} />
      <Path d="M44 40 L54 34 L56 44 L46 48 Z" fill={palette.ivory} />
      <Circle cx={52} cy={38} r={2} fill={palette.plum} />
    </Svg>
  );
}
export const RentMark = GiftMark;
export const WarmMark = GiftMark;
