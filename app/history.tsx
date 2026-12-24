import { useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GhostButton, GlassCard, Rise, Screen, SectionTitle, TagCard, UrgencyPill } from '@/components/ui';
import { assessGift, daysLeftLabel } from '@/lib/gifts';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { dateLabel, money, timeLabel } from '@/lib/types';

export default function HistoryScreen() {
  const router = useRouter();
  const { gifts, history, deleteGift, clearHistory } = useApp();
  const [note, setNote] = useState<string | null>(null);
  const [openDraft, setOpenDraft] = useState<string | null>(null);
  return (
    <Screen eyebrow="GIFTLEDGER · HISTORY" title="Ledger and past drafts"
      sub="Selections start fresh every visit. Your gifts and coach drafts stay here for one tap reuse.">
      {note ? <Text style={styles.note}>{note}</Text> : null}
      <Rise index={0}>
        <GlassCard>
          <SectionTitle>All gifts</SectionTitle>
          {gifts.length === 0 ? (
            <Text style={styles.body}>No gifts yet. Add one from the Add tab and it will appear here with its deadline.</Text>
          ) : gifts.map((gift) => {
            const a = assessGift(gift);
            return (
              <View key={gift.id} style={styles.row}>
                <View style={{ flex: 1, gap: 4 }}>
                  <Text style={styles.name}>{gift.item}</Text>
                  <Text style={styles.body}>
                    {money(gift.price)} · return by {a.deadlineLabel} · {daysLeftLabel(a.daysLeft).toLowerCase()} · added {dateLabel(gift.savedAt)}
                  </Text>
                  <UrgencyPill urgency={a.urgency} />
                </View>
                <View style={styles.actions}>
                  <Pressable accessibilityRole="button" style={styles.smallBtn}
                    onPress={() => router.push(('/add?id=' + gift.id) as never)}>
                    <Text style={styles.smallBtnText}>Edit</Text>
                  </Pressable>
                  <Pressable accessibilityRole="button" style={styles.smallBtn}
                    onPress={() => { deleteGift(gift.id); setNote('Deleted: ' + gift.item + '.'); }}>
                    <Text style={[styles.smallBtnText, { color: palette.error }]}>Delete</Text>
                  </Pressable>
                </View>
              </View>
            );
          })}
        </GlassCard>
      </Rise>
      <Rise index={1}>
        <TagCard>
          <SectionTitle>Past coach drafts</SectionTitle>
          {history.length === 0 ? (
            <Text style={styles.body}>No drafts yet. Write a thank you note or an exchange message on the Coach screen and it will be saved here.</Text>
          ) : history.map((h) => (
            <View key={h.id} style={styles.draftRow}>
              <Pressable accessibilityRole="button" style={{ flex: 1 }}
                onPress={() => setOpenDraft(openDraft === h.id ? null : h.id)}>
                <Text style={styles.name}>{h.title}</Text>
                <Text style={styles.body}>{dateLabel(h.at)} at {timeLabel(h.at)} · tap to {openDraft === h.id ? 'hide' : 'read'}</Text>
              </Pressable>
              {openDraft === h.id && h.detail ? <Text style={styles.draftText}>{h.detail}</Text> : null}
            </View>
          ))}
          <GhostButton label="Clear history" onPress={() => { clearHistory(); setNote('History cleared.'); }} />
        </TagCard>
      </Rise>
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  name: { ...type.bodyStrong, color: palette.ink },
  note: { ...type.bodyStrong, color: palette.ok },
  row: { flexDirection: 'row', gap: 12, paddingVertical: 10, borderTopWidth: 1, borderTopColor: palette.line },
  actions: { gap: 8 },
  smallBtn: { minHeight: 44, minWidth: 76, alignItems: 'center', justifyContent: 'center', borderRadius: 999, backgroundColor: palette.apricotSoft, paddingHorizontal: 14 },
  smallBtnText: { fontWeight: '700', fontSize: 13, color: palette.plum },
  draftRow: { gap: 6, paddingVertical: 8, borderTopWidth: 1, borderTopColor: palette.line },
  draftText: { ...type.body, color: palette.inkSoft, backgroundColor: palette.surfaceSoft, borderRadius: 16, padding: 14 },
});
