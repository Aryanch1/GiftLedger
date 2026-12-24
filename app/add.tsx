import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Chip, Field, GhostButton, GlassCard, PrimaryButton, Rise, Screen, SectionTitle, Stepper } from '@/components/ui';
import { assessGift, todayISO, validateGift } from '@/lib/gifts';
import { useApp } from '@/lib/store';
import { palette, type } from '@/lib/theme';
import { DECISION_LABEL, type Decision, type Direction, type Gift } from '@/lib/types';

export default function AddGiftScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ id?: string }>();
  const { gifts, addGift, updateGift, recordHistory } = useApp();
  const existing = useMemo(() => gifts.find((g) => g.id === params.id) ?? null, [gifts, params.id]);
  const [item, setItem] = useState(existing?.item.replace(/^Demo: /, '') ?? '');
  const [store, setStore] = useState(existing?.store ?? '');
  const [person, setPerson] = useState(existing?.person ?? '');
  const [price, setPrice] = useState(existing ? String(existing.price) : '');
  const [date, setDate] = useState(existing?.date ?? todayISO());
  const [windowDays, setWindowDays] = useState(existing?.windowDays ?? 30);
  const [hasReceipt, setHasReceipt] = useState(existing?.hasReceipt ?? true);
  const [direction, setDirection] = useState<Direction>(existing?.direction ?? 'received');
  const [decision, setDecision] = useState<Decision>(existing?.decision ?? 'undecided');
  const [error, setError] = useState<string | null>(null);
  const [savedNote, setSavedNote] = useState<string | null>(null);

  const preview: Gift = {
    id: existing?.id ?? 'preview', item: item || 'Your gift', store, person,
    price: Number(price) || 0, date, windowDays, hasReceipt, direction, decision,
    savedAt: existing?.savedAt ?? 0,
  };
  const assessed = assessGift(preview);

  const save = () => {
    const input = { item: item.trim(), store: store.trim(), person: person.trim(), price: Number(price) || 0, date: date.trim(), windowDays, hasReceipt, direction, decision };
    const problem = validateGift(input);
    if (problem) { setError(problem); setSavedNote(null); return; }
    setError(null);
    if (existing) {
      updateGift(existing.id, input);
      setSavedNote('Saved. ' + input.item + ' now sits on the timeline with its updated deadline.');
    } else {
      addGift(input);
      recordHistory('Added gift: ' + input.item, 'gift', JSON.stringify(input));
      setSavedNote('Added. ' + input.item + ' is on the timeline, return by ' + assessed.deadlineLabel + '.');
    }
  };

  return (
    <Screen eyebrow="GIFTLEDGER · ADD GIFT" title={existing ? 'Edit gift' : 'Add a gift'}
      sub="The deadline is worked out from the date plus the store return window. Selections start fresh each visit.">
      <Rise index={0}>
        <GlassCard>
          <SectionTitle>The gift</SectionTitle>
          <Field label="Item" placeholder="Knit sweater, size M" value={item} onChangeText={setItem} />
          <Field label="Store" placeholder="Where it came from" value={store} onChangeText={setStore} />
          <Field label={direction === 'received' ? 'Who gave it?' : 'Who is it for?'} placeholder="Aunt Priya" value={person} onChangeText={setPerson} />
          <Field label="Price in dollars" placeholder="68" value={price} onChangeText={setPrice} keyboardType="decimal-pad" />
          <View style={styles.chipRow}>
            <Chip label="I received it" selected={direction === 'received'} onPress={() => setDirection('received')} />
            <Chip label="I gave it" selected={direction === 'given'} onPress={() => setDirection('given')} />
          </View>
        </GlassCard>
      </Rise>
      <Rise index={1}>
        <GlassCard>
          <SectionTitle>The return window</SectionTitle>
          <Field label="Date bought or received (YYYY-MM-DD)" placeholder={todayISO()} value={date} onChangeText={setDate} autoCapitalize="none" />
          <Stepper label="Return window" value={windowDays} unit="days" step={5} min={0} max={365} onChange={setWindowDays} />
          <View style={styles.chipRow}>
            {[14, 30, 60, 90].map((d) => (
              <Chip key={d} label={d + ' days'} selected={windowDays === d} onPress={() => setWindowDays(d)} />
            ))}
          </View>
          <View style={styles.chipRow}>
            <Chip label="Receipt yes" selected={hasReceipt} onPress={() => setHasReceipt(true)} />
            <Chip label="No receipt" selected={!hasReceipt} onPress={() => setHasReceipt(false)} />
          </View>
          <Text style={styles.body}>Return by <Text style={styles.strong}>{assessed.deadlineLabel}</Text>. That is {assessed.daysLeft} days from today, status {assessed.urgency}.</Text>
        </GlassCard>
      </Rise>
      <Rise index={2}>
        <GlassCard>
          <SectionTitle>Your decision</SectionTitle>
          <View style={styles.chipRow}>
            {(['undecided', 'keep', 'return', 'exchange'] as Decision[]).map((d) => (
              <Chip key={d} label={DECISION_LABEL[d]} selected={decision === d} onPress={() => setDecision(d)} />
            ))}
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
          {savedNote ? <Text style={styles.saved}>{savedNote}</Text> : null}
          <PrimaryButton label={existing ? 'Save changes' : 'Add to ledger'} onPress={save} />
          <GhostButton label="Back to ledger" onPress={() => router.replace('/' as never)} />
        </GlassCard>
      </Rise>
    </Screen>
  );
}
const styles = StyleSheet.create({
  body: { ...type.body, color: palette.body },
  strong: { fontWeight: '800', color: palette.plum },
  chipRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  error: { ...type.bodyStrong, color: palette.error },
  saved: { ...type.bodyStrong, color: palette.ok },
});
