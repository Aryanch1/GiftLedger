import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { Pressable, RefreshControl, ScrollView, StyleSheet, Text, TextInput, View, type TextInputProps, type ViewStyle } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withDelay, withRepeat, withSpring, withTiming } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { GiftMark } from '@/lib/icons';
import { font, palette, radii, shadows, type, useResponsive } from '@/lib/theme';
import { URGENCY_LABEL, type Urgency } from '@/lib/types';

/** Two-layer frosted glass: outer view carries background + shadow, inner overflow:hidden view clips the BlurView. A bare BlurView paints a hard plate on Android. */
export function GlassCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={[styles.glassOuter, style]}>
      <View style={styles.glassClip}>
        <BlurView intensity={36} tint="light" style={StyleSheet.absoluteFill} />
        <View style={styles.glassInner}>{children}</View>
      </View>
    </View>
  );
}
/**
 * Gift tag card: ivory tag with a punched hole and string notch on the
 * left edge, dashed stitch border, apricot under-tag offset behind.
 */
export function TagCard({ children, style }: { children: React.ReactNode; style?: ViewStyle }) {
  return (
    <View style={styles.tagWrap}>
      <View style={styles.tagUnder} />
      <View style={[styles.tagCard, shadows.float, style]}>
        <View style={styles.tagHole} />
        <View style={styles.tagString} />
        {children}
      </View>
    </View>
  );
}
export function PrimaryButton({ label, onPress, disabled, tone = 'ember' }: { label: string; onPress: () => void; disabled?: boolean; tone?: 'ember' | 'coral' | 'teal' }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const colors = tone === 'teal' ? [palette.deep, palette.deepDark] as const : [palette.ember, palette.emberDeep] as const;
  return (
    <Animated.View style={[animated, { opacity: disabled ? 0.55 : 1 }]}>
      <Pressable onPress={() => { void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light); onPress(); }}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        disabled={disabled} accessibilityRole="button">
        <LinearGradient colors={colors} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          style={[styles.primaryButton, shadows.glow]}>
          <Text style={styles.primaryButtonText}>{label}</Text>
        </LinearGradient>
      </Pressable>
    </Animated.View>
  );
}
export function GhostButton({ label, onPress }: { label: string; onPress: () => void }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <Animated.View style={animated}>
      <Pressable onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.95, { damping: 12, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 10, stiffness: 260 }); }}
        accessibilityRole="button" style={styles.ghostButton}>
        <Text style={styles.ghostButtonText}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Chip({ label, icon, selected, onPress, danger }: { label: string; icon?: string; selected: boolean; onPress: () => void; danger?: boolean }) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  const selectedStyle = danger ? styles.chipDanger : styles.chipSelected;
  return (
    <Animated.View style={animated}>
      <Pressable onPress={() => { scale.value = withSpring(1.1, { damping: 8, stiffness: 400 }, () => { scale.value = withSpring(1, { damping: 10, stiffness: 300 }); }); void Haptics.selectionAsync(); onPress(); }}
        accessibilityRole="button" accessibilityState={{ selected }}
        style={[styles.chip, selected ? selectedStyle : styles.chipPlain]}>
        {icon ? <Ionicons name={icon as never} size={17} color={selected ? '#FFFFFF' : palette.deep} /> : null}
        <Text style={[styles.chipText, selected ? styles.chipTextSelected : styles.chipTextPlain]}>{label}</Text>
      </Pressable>
    </Animated.View>
  );
}
export function Field({ label, ...props }: { label: string } & TextInputProps) {
  return (
    <View style={styles.fieldWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput placeholderTextColor={palette.inkLight} style={styles.fieldInput} {...props} />
    </View>
  );
}
export function Stepper({ label, value, unit, step = 1, min = 0, max = 100, onChange, format }: {
  label: string; value: number; unit: string; step?: number; min?: number; max?: number; onChange: (v: number) => void; format?: (v: number) => string;
}) {
  const bump = (d: number) => { void Haptics.selectionAsync(); onChange(Math.round(Math.max(min, Math.min(max, value + d)) * 100) / 100); };
  return (
    <View style={styles.stepperWrap}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={styles.stepperRow}>
        <Pressable accessibilityRole="button" accessibilityLabel={'Less ' + label} onPress={() => bump(-step)} style={styles.stepBtn}>
          <Ionicons name="remove" size={20} color={palette.deep} />
        </Pressable>
        <Text style={styles.stepValue}>{format ? format(value) : value}<Text style={styles.stepUnit}> {unit}</Text></Text>
        <Pressable accessibilityRole="button" accessibilityLabel={'More ' + label} onPress={() => bump(step)} style={styles.stepBtn}>
          <Ionicons name="add" size={20} color={palette.deep} />
        </Pressable>
      </View>
    </View>
  );
}
export function SectionTitle({ children }: { children: string }) {
  return <Text style={styles.sectionTitle}>{children}</Text>;
}
export function Badge({ label, tone = 'demo' }: { label: string; tone?: 'demo' | 'live' }) {
  return <View style={[styles.badge, tone === 'live' ? styles.badgeLive : styles.badgeDemo]}><Text style={styles.badgeText}>{label}</Text></View>;
}
const URGENCY_STYLE: Record<Urgency, { bg: string; fg: string; icon: string }> = {
  safe: { bg: palette.okSoft, fg: palette.ok, icon: 'checkmark-circle' },
  soon: { bg: palette.amberSoft, fg: palette.amberDeep, icon: 'time' },
  urgent: { bg: palette.emberSoft, fg: palette.emberDeep, icon: 'alarm' },
  expired: { bg: palette.errorSoft, fg: palette.error, icon: 'close-circle' },
};
export function UrgencyPill({ urgency }: { urgency: Urgency }) {
  const s = URGENCY_STYLE[urgency];
  return (
    <View style={[styles.urgencyPill, { backgroundColor: s.bg }]}>
      <Ionicons name={s.icon as never} size={16} color={s.fg} />
      <Text style={[styles.urgencyText, { color: s.fg }]}>{URGENCY_LABEL[urgency]}</Text>
    </View>
  );
}
export function urgencyColor(urgency: Urgency): string {
  return urgency === 'expired' ? palette.error : urgency === 'urgent' ? palette.emberDeep
    : urgency === 'soon' ? palette.amberDeep : palette.ok;
}
export function Rise({ index = 0, children, style }: { index?: number; children: React.ReactNode; style?: ViewStyle }) {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withDelay(index * 70, withSpring(1, { damping: 16, stiffness: 180 })); }, [index, t]);
  const animated = useAnimatedStyle(() => ({ opacity: t.value, transform: [{ translateY: (1 - t.value) * 18 }] }));
  return <Animated.View style={[animated, style]}>{children}</Animated.View>;
}
/**
 * Custom refresh motif: a gift box lid lifting and settling. On web
 * the header button triggers it; native pull uses RefreshControl
 * with the same apricot tint.
 */
export function GiftRefresh({ active, onPress }: { active: boolean; onPress?: () => void }) {
  const t = useSharedValue(0);
  useEffect(() => {
    if (active) t.value = withRepeat(withTiming(1, { duration: 700 }), -1, true);
    else t.value = withSpring(0.2, { damping: 14, stiffness: 160 });
  }, [active, t]);
  const lid = useAnimatedStyle(() => ({
    transform: [{ translateY: -t.value * 7 }, { rotate: (-t.value * 9) + 'deg' }],
  }));
  const box = useAnimatedStyle(() => ({ transform: [{ scale: 0.96 + t.value * 0.06 }] }));
  return (
    <Pressable onPress={onPress} accessibilityRole="button" accessibilityLabel="Refresh gift deadlines" style={styles.refreshBtn}>
      <View style={styles.refreshWell}>
        <Animated.View style={box}>
          <Ionicons name="gift" size={22} color={palette.plum} />
        </Animated.View>
        <Animated.View style={[styles.refreshLid, lid]} />
      </View>
    </Pressable>
  );
}
const TABS: { href: string; label: string; icon: string }[] = [
  { href: '/', label: 'Ledger', icon: 'gift' },
  { href: '/add', label: 'Add', icon: 'add-circle' },
  { href: '/coach', label: 'Coach', icon: 'chatbubbles' },
  { href: '/history', label: 'History', icon: 'time' },
  { href: '/settings', label: 'Settings', icon: 'settings-outline' },
];
function isActive(pathname: string, href: string): boolean {
  return pathname === href || (href === '/' && pathname === '/index');
}
/** Plum bottom bar for phones with an apricot active pill. */
export function BottomBar() {
  const router = useRouter(); const pathname = usePathname(); const insets = useSafeAreaInsets();
  return (
    <View style={[styles.dock, { paddingBottom: Math.max(insets.bottom, 8) }]}>
      {TABS.map((t) => {
        const active = isActive(pathname, t.href);
        return (
          <Pressable key={t.href} accessibilityRole="button" accessibilityState={{ selected: active }}
            onPress={() => { void Haptics.selectionAsync(); router.replace(t.href as never); }}
            style={styles.dockTab}>
            <View style={[styles.dockIcon, active ? styles.dockIconActive : null]}>
              <Ionicons name={t.icon as never} size={20} color={active ? palette.plumDark : '#E4CBD9'} />
            </View>
            <Text style={[styles.dockText, active ? styles.dockTextActive : null]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
/** Top segmented tabs for wide screens (tablet, foldable open, desktop). */
export function TopTabs() {
  const router = useRouter(); const pathname = usePathname();
  return (
    <View style={styles.segmented}>
      {TABS.map((t) => {
        const active = isActive(pathname, t.href);
        return (
          <Pressable key={t.href} accessibilityRole="button" accessibilityState={{ selected: active }}
            onPress={() => { void Haptics.selectionAsync(); router.replace(t.href as never); }}
            style={[styles.segment, active ? styles.segmentActive : null]}>
            <Ionicons name={t.icon as never} size={17} color={active ? '#FFFFFF' : palette.plum} />
            <Text style={[styles.segmentText, active ? styles.segmentTextActive : null]}>{t.label}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}
/** Ivory screen: top segmented tabs on wide, plum bottom bar on phone. */
export function Screen({ eyebrow, title, sub, children, refreshing, onRefresh, hideTabs }: {
  eyebrow: string; title: string; sub?: string; children: React.ReactNode;
  refreshing?: boolean; onRefresh?: () => void; hideTabs?: boolean;
}) {
  const insets = useSafeAreaInsets(); const r = useResponsive();
  const wide = r.breakpoint === 'wide' || r.breakpoint === 'desktop';
  return (
    <LinearGradient colors={['#FBF3E7', '#F3E2EC', '#F8EBDD']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.screen}>
      <View style={{ flex: 1 }}>
        <View style={[styles.header, { paddingTop: insets.top + 14, paddingHorizontal: r.pad }]}>
          <View style={[styles.headerInner, { maxWidth: r.contentMaxWidth }]}>
            <View style={styles.headerRow}>
              <GiftMark size={46} fill={0.7} />
              <View style={{ flex: 1 }}>
                <Text style={styles.eyebrow}>{eyebrow}</Text>
                <Text style={[r.display, styles.headerTitle]}>{title}</Text>
              </View>
              {onRefresh ? <GiftRefresh active={!!refreshing} onPress={onRefresh} /> : null}
            </View>
            {sub ? <Text style={styles.headerSub}>{sub}</Text> : null}
            {!hideTabs && wide ? <TopTabs /> : null}
          </View>
        </View>
        <ScrollView contentContainerStyle={[styles.body, { paddingHorizontal: r.pad, paddingBottom: 34 }]}
          showsVerticalScrollIndicator={false}
          refreshControl={onRefresh ? <RefreshControl refreshing={!!refreshing} onRefresh={onRefresh} tintColor={palette.emberDeep} colors={[palette.ember, palette.plum]} /> : undefined}>
          <View style={{ maxWidth: r.contentMaxWidth, width: '100%', alignSelf: 'center', gap: 16 }}>{children}</View>
        </ScrollView>
        {hideTabs || wide ? null : <BottomBar />}
      </View>
    </LinearGradient>
  );
}
export function ScreenShell({ children }: { children: React.ReactNode }) {
  const r = useResponsive();
  const wide = r.breakpoint === 'wide' || r.breakpoint === 'desktop';
  return (
    <LinearGradient colors={['#FBF3E7', '#F3E2EC', '#F8EBDD']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.screen}>
      <View style={{ flex: 1 }}>
        {!wide ? null : (
          <View style={{ paddingHorizontal: r.pad, paddingTop: 14 }}>
            <View style={{ maxWidth: r.contentMaxWidth, width: '100%', alignSelf: 'center' }}><TopTabs /></View>
          </View>
        )}
        <View style={{ flex: 1 }}>{children}</View>
        {wide ? null : <BottomBar />}
      </View>
    </LinearGradient>
  );
}
export function HubHeader({ title }: { title: string; current?: string }) {
  return (
    <View style={styles.hubHeader}>
      <Text style={styles.eyebrow}>GIFTLEDGER</Text>
      <Text style={[type.title, styles.headerTitle]}>{title}</Text>
    </View>
  );
}
export function BouncingDots() {
  const t = useSharedValue(0);
  useEffect(() => { t.value = withRepeat(withTiming(1, { duration: 600 }), -1, true); }, [t]);
  const animated = useAnimatedStyle(() => ({ opacity: 0.35 + t.value * 0.65, transform: [{ translateY: -t.value * 4 }] }));
  return (
    <View style={styles.dots}>
      {[0, 1, 2].map((i) => <Animated.View key={i} style={[styles.dot, animated]} />)}
    </View>
  );
}
const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: palette.ground },
  header: { paddingBottom: 6 },
  headerInner: { width: '100%', alignSelf: 'center' },
  headerRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  eyebrow: { ...type.label, color: palette.emberDeep, marginBottom: 4 },
  headerTitle: { color: palette.ink },
  headerSub: { ...type.body, color: palette.inkSoft, marginTop: 8, maxWidth: 640 },
  body: { paddingTop: 14 },
  dock: { flexDirection: 'row', backgroundColor: palette.plum, borderTopWidth: 1, borderTopColor: palette.plumDark, paddingTop: 8, paddingHorizontal: 8 },
  dockTab: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 3, minHeight: 52 },
  dockIcon: { width: 48, height: 30, borderRadius: 999, alignItems: 'center', justifyContent: 'center' },
  dockIconActive: { backgroundColor: palette.apricot },
  dockText: { fontSize: 12, fontWeight: '700', color: '#E4CBD9' },
  dockTextActive: { color: palette.apricot },
  segmented: { flexDirection: 'row', backgroundColor: palette.plumSoft, borderRadius: 999, padding: 5, marginTop: 14, gap: 4 },
  segment: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 7, minHeight: 46, borderRadius: 999, paddingHorizontal: 10 },
  segmentActive: { backgroundColor: palette.plum },
  segmentText: { fontWeight: '700', fontSize: 14, color: palette.plum },
  segmentTextActive: { color: '#FFFFFF' },
  glassOuter: { borderRadius: radii.card, backgroundColor: palette.glass, ...shadows.card },
  glassClip: { borderRadius: radii.card, overflow: 'hidden', borderWidth: 1, borderColor: 'rgba(255,255,255,0.85)' },
  glassInner: { padding: 20, gap: 10 },
  tagWrap: { position: 'relative' },
  tagUnder: { position: 'absolute', left: 12, right: -4, bottom: -7, top: 12, borderRadius: radii.card, backgroundColor: palette.apricotSoft, opacity: 0.95 },
  tagCard: { backgroundColor: palette.surface, borderRadius: radii.card, borderWidth: 1.5, borderColor: palette.line, borderStyle: 'dashed', padding: 20, paddingLeft: 34, gap: 8 },
  tagHole: { position: 'absolute', left: 12, top: 18, width: 13, height: 13, borderRadius: 7, backgroundColor: palette.ground, borderWidth: 2, borderColor: palette.apricot },
  tagString: { position: 'absolute', left: 17, top: 30, width: 2, height: 26, backgroundColor: palette.apricot, transform: [{ rotate: '18deg' }] },
  primaryButton: { minHeight: 56, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.5)' },
  primaryButtonText: { fontFamily: font.bold, fontSize: 16, color: '#FFFFFF' },
  ghostButton: { minHeight: 52, borderRadius: 999, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 22, backgroundColor: palette.glassStrong, borderWidth: 1.5, borderColor: palette.line },
  ghostButtonText: { fontWeight: '700', fontSize: 15, color: palette.deep },
  chip: { minHeight: 46, borderRadius: 999, paddingHorizontal: 16, flexDirection: 'row', gap: 7, alignItems: 'center', justifyContent: 'center', borderWidth: 1.5 },
  chipPlain: { backgroundColor: palette.surface, borderColor: palette.line },
  chipSelected: { backgroundColor: palette.deep, borderColor: palette.deep },
  chipDanger: { backgroundColor: palette.emberDeep, borderColor: palette.emberDeep },
  chipText: { fontWeight: '700', fontSize: 14 },
  chipTextPlain: { color: palette.deep },
  chipTextSelected: { color: '#FFFFFF' },
  fieldWrap: { gap: 6 },
  fieldLabel: { ...type.label, color: palette.inkSoft },
  fieldInput: { minHeight: 54, borderRadius: radii.input, borderWidth: 1.5, borderColor: palette.line, backgroundColor: palette.surface, paddingHorizontal: 14, fontSize: 16, color: palette.ink },
  stepperWrap: { gap: 6, flex: 1, minWidth: 150 },
  stepperRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: palette.surface, borderWidth: 1.5, borderColor: palette.line, borderRadius: radii.input, paddingHorizontal: 8, minHeight: 54 },
  stepBtn: { width: 44, height: 44, borderRadius: 999, backgroundColor: palette.apricotSoft, alignItems: 'center', justifyContent: 'center' },
  stepValue: { fontFamily: font.display, fontSize: 20, color: palette.ink },
  stepUnit: { fontFamily: font.bold, fontSize: 12, color: palette.inkSoft },
  sectionTitle: { ...type.title, color: palette.ink, marginTop: 8 },
  badge: { alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 10, paddingVertical: 4 },
  badgeDemo: { backgroundColor: palette.amberSoft },
  badgeLive: { backgroundColor: palette.okSoft },
  badgeText: { fontSize: 11, fontWeight: '800', letterSpacing: 1, color: palette.deepDark },
  urgencyPill: { alignSelf: 'flex-start', flexDirection: 'row', alignItems: 'center', gap: 7, borderRadius: 999, paddingHorizontal: 14, paddingVertical: 8 },
  urgencyText: { fontFamily: font.bold, fontSize: 14, letterSpacing: 0.4 },
  refreshBtn: { minWidth: 52, minHeight: 44, alignItems: 'center', justifyContent: 'center' },
  refreshWell: { width: 48, height: 48, borderRadius: 999, backgroundColor: 'rgba(255,253,248,0.8)', borderWidth: 1, borderColor: palette.line, alignItems: 'center', justifyContent: 'center' },
  refreshLid: { position: 'absolute', top: 9, width: 26, height: 6, borderRadius: 3, backgroundColor: palette.apricot },
  hubHeader: { paddingTop: 10, paddingBottom: 8 },
  dots: { flexDirection: 'row', gap: 6, alignItems: 'center', justifyContent: 'center', paddingVertical: 8 },
  dot: { width: 9, height: 9, borderRadius: 5, backgroundColor: palette.ember },
});
