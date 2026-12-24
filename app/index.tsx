import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Badge, Chip, GhostButton, GlassCard, PrimaryButton, Rise, Screen, SectionTitle, TagCard, UrgencyPill, urgencyColor } from '@/components/ui';
import { daysLeftLabel, summarize, timelineOrder, type GiftAssessment } from '@/lib/gifts';
import { useApp } from '@/lib/store';
import { font, palette, type, useResponsive } from '@/lib/theme';
import { DECISION_LABEL, money } from '@/lib/types';

function GiftRow({ a, index }: { a: GiftAssessment; index: number }) {
  const router = useRouter();
  const { updateGift, deleteGift } = useApp();
  const g = a.gift;
  return (
    <Rise index={index}>
      <View style={styles.timelineRow}>
        <View style={styles.railCol}>
          <View style={[styles.railDot, { backgroundColor: urgencyColor(a.urgency) }]} />
          <View style={styles.railLine} />
        </View>
        <View style={{ flex: 1 }}>
          <TagCard>
            <View style={styles.rowTop}>
              <View style={{ flex: 1, gap: 3 }}>
                <Text style={styles.itemName}>{g.item}</Text>
                <Text style={styles.meta}>
                  {g.direction === 'received' ? 'From ' : 'For '}{g.person || 'someone'} · {g.store || 'store not noted'} · {money(g.price)}
                  {g.hasReceipt ? ' · receipt yes' : ' · no receipt'}
                </Text>
                <Text style={styles.meta}>Return by {a.deadlineLabel} · {DECISION_LABEL[g.decision]}</Text>
              </View>
              <View style={styles.daysBox}>
                <Text style={[styles.daysNumber, { color: urgencyColor(a.urgency) }]}>{Math.abs(a.daysLeft)}</Text>
                <Text style={styles.daysUnit}>{a.daysLeft < 0 ? 'days past' : a.daysLeft === 1 ? 'day left' : 'days left'}</Text>
              </View>
            </View>
            <View style={styles.rowBottom}>
              <UrgencyPill urgency={a.urgency} />
              {g.demo ? <Badge label="DEMO" /> : null}
              <Text style={[styles.meta, { color: urgencyColor(a.urgency), fontWeight: '700' }]}>{daysLeftLabel(a.daysLeft)}</Text>
            </View>
            <View style={styles.chipRow}>
              {(['keep', 'return', 'exchange', 'undecided'] as const).map((d) => (
                <Chip key={d} label={DECISION_LABEL[d]} selected={g.decision === d}
                  onPress={() => updateGift(g.id, { decision: d })} />
              ))}
            </View>
            <View style={styles.actionRow}>
              <Pressable accessibilityRole="button" style={styles.smallBtn}
                onPress={() => router.push(('/add?id=' + g.id) as never)}>
                <Ionicons name="create-outline" size={16} color={palette.plum} />
                <Text style={styles.smallBtnText}>Edit</Text>
              </Pressable>
              <Pressable accessibilityRole="button" style={styles.smallBtn}
                onPress={() => router.push(('/coach?giftId=' + g.id) as never)}>
                <Ionicons name="chatbubbles-outline" size={16} color={palette.plum} />
                <Text style={styles.smallBtnText}>Draft a note</Text>
              </Pressable>
              <Pressable accessibilityRole="button" style={styles.smallBtn} onPress={() => deleteGift(g.id)}>
                <Ionicons name="trash-outline" size={16} color={palette.error} />
                <Text style={[styles.smallBtnText, { color: palette.error }]}>Delete</Text>
              </Pressable>
            </View>
          </TagCard>
        </View>
      </View>
    </Rise>
  );
}

export default function LedgerScreen() {
  const router = useRouter();
  const { gifts, demoActive, clearDemo, loadDemo } = useApp();
  const r = useResponsive();
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<'all' | 'open' | 'urgent' | 'kept'>('all');
  const summary = useMemo(() => summarize(gifts), [gifts]);
  const timeline = useMemo(() => timelineOrder(gifts), [gifts]);
  const shown = timeline.filter((a) =>
    filter === 'all' ? true
      : filter === 'open' ? a.daysLeft >= 0 && a.gift.decision !== 'keep'
      : filter === 'urgent' ? a.urgency === 'urgent' || a.urgency === 'soon'
      : a.gift.decision === 'keep');
  const refresh = () => { setRefreshing(true); setTimeout(() => setRefreshing(false), 800); };
  const summaryCard = (
    <GlassCard>
      <Text style={styles.summaryLabel}>VALUE AT RISK</Text>
      <Text style={styles.summaryNumber}>{money(summary.valueAtRisk)}</Text>
      <Text style={styles.meta}>
        Still recoverable across {summary.total} gifts if you decide before each window closes.
        {summary.nextDeadline ? ' Next deadline: ' + summary.nextDeadline.gift.item + ' on ' + summary.nextDeadline.deadlineLabel + ' (' + daysLeftLabel(summary.nextDeadline.daysLeft).toLowerCase() + ').' : ''}
      </Text>
      <View style={styles.statRow}>
        <View style={styles.statCell}><Text style={[styles.statValue, { color: palette.emberDeep }]}>{summary.urgentCount}</Text><Text style={styles.statLabel}>URGENT</Text></View>
        <View style={styles.statCell}><Text style={[styles.statValue, { color: palette.amberDeep }]}>{summary.soonCount}</Text><Text style={styles.statLabel}>SOON</Text></View>
        <View style={styles.statCell}><Text style={[styles.statValue, { color: palette.error }]}>{summary.expiredCount}</Text><Text style={styles.statLabel}>EXPIRED</Text></View>
        <View style={styles.statCell}><Text style={styles.statValue}>{summary.undecidedCount}</Text><Text style={styles.statLabel}>UNDECIDED</Text></View>
      </View>
      {summary.expiredValue > 0 ? <Text style={[styles.meta, { color: palette.error }]}>{money(summary.expiredValue)} already past its window. Ask the store anyway, politeness sometimes opens doors.</Text> : null}
      <PrimaryButton label="Add a gift" onPress={() => router.push('/add' as never)} />
      {demoActive ? <GhostButton label="Clear demo gifts" onPress={clearDemo} /> : <GhostButton label="Load demo gifts" onPress={loadDemo} />}
    </GlassCard>
  );
  const list = (
    <>
      <View style={styles.chipRow}>
        {([['all', 'All gifts'], ['open', 'Still open'], ['urgent', 'Closing soon'], ['kept', 'Kept']] as const).map(([id, label]) => (
          <Chip key={id} label={label} selected={filter === id} onPress={() => setFilter(id)} />
        ))}
      </View>
      {shown.length === 0 ? (
        <TagCard>
          <SectionTitle>Nothing here yet</SectionTitle>
          <Text style={styles.meta}>Add a gift you received or gave, with its return window, and GiftLedger will watch the deadline for you.</Text>
          <PrimaryButton label="Add your first gift" onPress={() => router.push('/add' as never)} />
        </TagCard>
      ) : shown.map((a, i) => <GiftRow key={a.gift.id} a={a} index={i} />)}
    </>
  );
  return (
    <Screen eyebrow="GIFTLEDGER · RETURN DEADLINES" title="Never miss a return window"
      sub="Every gift on one timeline, soonest deadline first, with the money still at risk up top."
      refreshing={refreshing} onRefresh={refresh}>
      {r.twoPane ? (
        <View style={styles.twoPane}>
          <View style={{ flex: 1, gap: 16 }}>{list}</View>
          <View style={{ width: 340, gap: 16 }}><Rise index={0}>{summaryCard}</Rise></View>
        </View>
      ) : (
        <>
          <Rise index={0}>{summaryCard}</Rise>
          {list}
        </>
      )}
    </Screen>
  );
}
const styles = StyleSheet.create({
  summaryLabel: { ...type.label, color: palette.emberDeep },
  summaryNumber: { fontFamily: font.display, fontSize: 56, lineHeight: 60, color: palette.plum },
  meta: { ...type.body, color: palette.inkSoft },
  statRow: { flexDirection: 'row', gap: 10 },
  statCell: { flex: 1, backgroundColor: palette.surfaceSoft, borderWidth: 1, borderColor: palette.line, borderRadius: 16, paddingVertical: 10, alignItems: 'center', gap: 2 },
  statValue: { fontFamily: font.display, fontSize: 22, color: palette.plum },
  statLabel: { ...type.label, fontSize: 9, color: palette.inkLight },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  twoPane: { flexDirection: 'row', gap: 22, alignItems: 'flex-start' },
  timelineRow: { flexDirection: 'row', gap: 12 },
  railCol: { width: 18, alignItems: 'center', paddingTop: 26 },
  railDot: { width: 15, height: 15, borderRadius: 8, borderWidth: 3, borderColor: palette.surface },
  railLine: { flex: 1, width: 3, borderRadius: 2, backgroundColor: palette.muted, marginTop: 4 },
  rowTop: { flexDirection: 'row', gap: 12, alignItems: 'flex-start' },
  itemName: { ...type.subtitle, color: palette.ink },
  daysBox: { alignItems: 'center', minWidth: 64 },
  daysNumber: { fontFamily: font.display, fontSize: 42, lineHeight: 44 },
  daysUnit: { ...type.label, fontSize: 9, color: palette.inkLight },
  rowBottom: { flexDirection: 'row', alignItems: 'center', gap: 10, flexWrap: 'wrap' },
  actionRow: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  smallBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 14, borderRadius: 999, backgroundColor: palette.apricotSoft },
  smallBtnText: { fontWeight: '700', fontSize: 13, color: palette.plum },
});
